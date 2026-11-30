const express = require('express');
const {google} = require('googleapis');
const Item = require('./models/item');
const bodyParser = require('body-parser');
const fs = require('fs')

const app = express();

app.use(express.static(__dirname));

app.use(bodyParser.urlencoded({extended: true}))

app.listen(3001, () => {
    console.log("Servidor rodando na porta 3001!");
})

async function getAuthSheets(){

    const auth = new google.auth.GoogleAuth({
        keyFile: "credentials.json",
        scopes: "https://www.googleapis.com/auth/spreadsheets"
    })

    const client = await auth.getClient();

    const googleSheets = google.sheets({
        version: 'v4',
        auth: client
    })

    const spreadsheetId = '1skz2Ieu33mifXCoTTfCeUPid7ESt91NK6Q4zv-d0me8'

    return{
        auth,
        client,
        googleSheets,
        spreadsheetId
    }

}

app.get('/metadata', async (req, res) => {

    const {googleSheets, auth, spreadsheetId} = await getAuthSheets();

    const metadata = await googleSheets.spreadsheets.get({
        auth,
        spreadsheetId
    })

    res.send(metadata.data)
})

function filterItems(itens){
    let i = itens.filter((el) => {
        if (el[0] != undefined && el[0] != 'Nome'){
            return el;
        }
    })

    i.sort(function (a, b) {
        if (a[0].toLowerCase() > b[0].toLowerCase()) {
            return 1;
        }
        if (a[0].toLowerCase() < b[0].toLowerCase()) {
            return -1;
        }
        return 0;
    });

    let nomes = [];
    let quantidade = 0;
    let novaLista = [];

    for (x of i){
        if (!nomes.includes(x[0])){                
            nomes.push(x[0]);
            quantidade = 1;
            novaLista.push([x[0], quantidade, x[1], x[2], x[3], x[4]])
        } else {
            novaLista[novaLista.length - 1][1] += 1
        }
    }

    return novaLista;
}

app.get('/visualizar', async (req, res) => {    
    const {googleSheets, auth, spreadsheetId} = await getAuthSheets();

    const getRows = await googleSheets.spreadsheets.values.get({
        auth,
        spreadsheetId,
        range: 'Página2'
    })

    let itens = getRows.data.values;
    let novaLista = filterItems(itens)

    res.render('visualizar.ejs', {novaLista: novaLista});
})

app.post('/addRow', async (req,res) => {
    const {googleSheets, auth, spreadsheetId} = await getAuthSheets();

    let i = new Item    
    i.nome = req.body.nome;
    i.imagem = req.body.imagem;
    i.quantidade = parseInt(req.body.quantidade);
    i.conteudo = req.body.conteudo;
    i.descricao = req.body.descricao;
    i.anotacoes = req.body.anotacoes;
    for (let x = 0; x < i.quantidade; x++){        
        let values;
        if (x == 0) {
            values = [[i.nome, i.imagem, i.descricao, i.conteudo, i.anotacoes]] 
        } else {
            values = [[i.nome, '', '', '']]
        }
        
        const row = await googleSheets.spreadsheets.values.append({
            auth,
            spreadsheetId,
            range: 'Página2',
            valueInputOption: "USER_ENTERED",
            resource: {
                values: values
            }
            
        })
    }
    res.sendFile(__dirname + '/views/adicionar.html')
})  

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/views/adicionar.html')
})

app.get('/inventario', (req, res) => {
    res.sendFile(__dirname + '/views/adicionar.html');
})

app.post('/editar', async (req, res) => {

    console.log(req.body)

    if (!req.body.select){

        res.redirect('/visualizar');

    } else {

        const {googleSheets, auth, spreadsheetId} = await getAuthSheets();

        const getRows = await googleSheets.spreadsheets.values.get({
            auth,
            spreadsheetId,
            range: 'Página2'
        })

        let itens = getRows.data.values;

        let id = req.body.select
            
        let novaLista = filterItems(itens)

        if (req.body.action == 'editar'){

            res.render('editar.ejs', {item: novaLista[id]})

        }
        
        else if (req.body.action == 'remover'){

            let deleteRange = []

            for (let x of getRows.data.values){
                if (novaLista[id][0] == x[0]){
                    if (deleteRange.length == 0){
                        deleteRange.push(getRows.data.values.indexOf(x))
                        deleteRange.push(getRows.data.values.indexOf(x))
                    } else {
                        deleteRange[1] = getRows.data.values.indexOf(x)
                    }
                }
            }

            googleSheets.spreadsheets.batchUpdate({        
                spreadsheetId: spreadsheetId,
                resource: {
                    'requests': [
                        {
                            'deleteDimension': {
                                'range': {
                                    'sheetId': 1673158819,
                                    'dimension': 'ROWS',
                                    'startIndex': deleteRange[0],
                                    'endIndex': deleteRange[1] + 1,
                                }
                            }
                        }
                    ]
                }
            
            })

            res.redirect('/visualizar');

        }        
    }
})

app.post('/editItem', async (req, res) => {

    const {googleSheets, auth, spreadsheetId} = await getAuthSheets();

    const getRows = await googleSheets.spreadsheets.values.get({
        auth,
        spreadsheetId,
        range: 'Página2'
    })

    let deleteRange = []

    for (let x of getRows.data.values){
        if (req.body.material == x[0]){
            if (deleteRange.length == 0){
                deleteRange.push(getRows.data.values.indexOf(x))
                deleteRange.push(getRows.data.values.indexOf(x))
            } else {
                deleteRange[1] = getRows.data.values.indexOf(x)
            }
        }
    }

    googleSheets.spreadsheets.batchUpdate({        
        spreadsheetId: spreadsheetId,
        resource: {
            'requests': [
                {
                    'deleteDimension': {
                        'range': {
                            'sheetId': 1673158819,
                            'dimension': 'ROWS',
                            'startIndex': deleteRange[0],
                            'endIndex': deleteRange[1] + 1,
                        }
                    }
                }
            ]
        }
        
    })

    let i = new Item    
    i.nome = req.body.nome;
    i.imagem = req.body.imagem;
    i.quantidade = parseInt(req.body.quantidade);
    i.conteudo = req.body.conteudo;
    i.descricao = req.body.descricao;
    i.anotacoes = req.body.anotacoes;
    
    for (let x = 0; x < i.quantidade; x++){        
        let values;
        if (x == 0) {
            values = [[i.nome, i.imagem, i.descricao, i.conteudo, i.anotacoes]] 
        } else {
            values = [[i.nome, '', '', '']]
        }
        
        const row = await googleSheets.spreadsheets.values.append({
            auth,
            spreadsheetId,
            range: 'Página2',
            valueInputOption: "USER_ENTERED",
            resource: {
                values: values
            }
            
        })
    }

    res.redirect('/visualizar')

})