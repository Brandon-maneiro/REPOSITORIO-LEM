const nonogramContainer = document.getElementById('nonogram-container');
const grid = nonogramContainer.querySelector('#grid');
let gridWidth = window.getComputedStyle(grid).getPropertyValue('grid-template-rows').split(" ").length;
let gridHeight = window.getComputedStyle(grid).getPropertyValue('grid-template-columns').split(" ").length;
const icons = nonogramContainer.querySelector('#icones');

const lapis = nonogramContainer.querySelector('#icones').querySelector('#lapis');
const xis = nonogramContainer.querySelector('#icones').querySelector('#xis');
const telaDerrota = nonogramContainer.querySelector('#tela-derrota');
const telaVitoria = nonogramContainer.querySelector('#tela-vitoria');

const salvarPontuacao = document.getElementsByClassName('salvar-input');

let selected = lapis;
let chance = 3;
let vitoria = [0, 0]
let vitorias = 0
let erros = 0
let playing = true
let pintando = false
let statusXis = ""

let sizesObj = { 6: "small", 11: "medium", 16: "large" }

document.addEventListener('mousedown', () => {
    pintando = true
    statusXis = ""
})

document.addEventListener('mouseup', () => {
    pintando = false
})

lapis.addEventListener('click', () => {
    xis.classList.remove('selected')
    lapis.classList.add('selected')
    selected = lapis
})

xis.addEventListener('click', () => {
    lapis.classList.remove('selected')
    xis.classList.add('selected')
    selected = xis
})

let gridArray = []
function generateGrid() {
    playing = true
    vitoria = [0, 0]
    gridArray = []
    grid.innerHTML = ""

    // Reseta as vidas
    for (const err of nonogramContainer.querySelector('#erros').children) {
        err.classList.remove('errado')
    }

    // Gera a grid
    for (let y of Array.from(Array(gridWidth).keys())) {
        let gridColumns = []
        for (let x of Array.from(Array(gridHeight).keys())) {
            const div = document.createElement('div')
            div.classList.add('y-' + y)
            div.classList.add('x-' + x)
            if (x != 0 && y != 0) {
                div.classList.add(sizesObj[gridWidth])
            }
            grid.appendChild(div)
            gridColumns.push(Math.floor(Math.random() * 5) + 1)
        }
        gridArray.push(gridColumns)
    }

    // Dicas horizontais
    gridArray.forEach((row, indexY) => {
        let c = 0
        row.forEach((value, indexX) => {
            if (indexX != 0 && indexY != 0) {
                if (value >= chance) {
                    vitoria[0]++
                    c++
                } else if (c != 0) {
                    grid.querySelector(".y-" + indexY + ".x-0").innerHTML += "<div>" + c + "</div>"
                    c = 0
                } else {
                    c = 0
                }
            }
        })
        if (c != 0) {
            grid.querySelector(".y-" + indexY + ".x-0").innerHTML += "<div>" + c + "</div>"
        }
    })

    // Dicas verticais
    for (let y = 1; y < gridHeight; y++) {
        let c = 0
        for (let x = 1; x < gridWidth; x++) {
            if (x != 0 && y != 0) {
                if (gridArray[x][y] >= chance) {
                    c++
                } else if (c != 0) {
                    grid.querySelector(".y-0" + ".x-" + y).innerHTML += "<div>" + c + "</div>"
                    c = 0
                } else {
                    c = 0
                }
            }
        }
        if (c != 0) {
            grid.querySelector(".y-0" + ".x-" + y).innerHTML += "<div>" + c + "</div>"
        }
    }

    // Checagem do click nas divs
    const events = ['mouseup', 'mousemove']
    for (const div of grid.children) {
        if (div.classList.contains("y-0") || div.classList.contains('x-0')) {
            //pass
        } else {
            events.forEach((evt) => {
                div.addEventListener(evt, () => {
                    if (playing && pintando) {
                        if (selected == lapis) {
                            if (div.innerHTML == "") {
                                if (gridArray[parseInt(div.classList[0].split('y-')[1])][parseInt(div.classList[1].split('x-')[1])] >= chance) {
                                    div.style['background-color'] = "black"
                                } else {
                                    div.innerHTML = "X"
                                    div.style['color'] = "red"
                                    erros++
                                    for (const err of nonogramContainer.querySelector('#erros').children) {
                                        if (!err.classList.contains('errado')) {
                                            err.classList.add('errado')
                                            if (err == nonogramContainer.querySelector('#erros').lastElementChild) {
                                                telaDerrota.querySelector('#vitorias').innerText = vitorias
                                                telaDerrota.querySelector('#erros-num').innerText = erros
                                                telaDerrota.style['display'] = "flex"
                                                playing = false
                                            }
                                            return
                                        }
                                    }
                                }
                            } else {
                                return
                            }
                        } else if (div.style['background-color'] != "black") {
                            if (div.innerHTML != "") {
                                if (statusXis == "") {
                                    statusXis = "apagando"
                                }
                                if (statusXis == "apagando") {
                                    div.innerHTML = ""
                                }
                            } else {
                                if (statusXis == "") {
                                    statusXis = "colocando"
                                }
                                if (statusXis == "colocando") {
                                    div.style['color'] = "black"
                                    div.innerHTML = "X"
                                }
                            }
                        }
                    }
                })
            })
        }
    }
}

generateGrid()

// Checagem do click geral
addEventListener('click', () => {
    let c = 0
    vitoria[1] = 0
    for (const div of grid.children) {
        if (div.style.backgroundColor == "black") {
            vitoria[1]++
            c++
        }
    }
    if (vitoria[0] == vitoria[1] && playing) {
        vitorias++
        telaVitoria.querySelector('#vitorias').innerText = vitorias
        telaVitoria.querySelector('#erros-num').innerText = erros
        telaVitoria.style['display'] = "flex"
        playing = false
    }
})

telaVitoria.querySelector('#continuar-input').addEventListener('click', () => {
    telaVitoria.style['display'] = "none"
    generateGrid()
})

telaDerrota.querySelector('#tentar-input').addEventListener('click', () => {
    telaDerrota.style['display'] = "none"
    vitorias = 0
    erros = 0
    generateGrid()
})

for (const b of salvarPontuacao) {
    b.addEventListener('click', () => {
        if (vitorias > 0) {
            const data = {
                vitorias: vitorias,
                erros: erros,
                modo: String(gridWidth-1) + "X" + String(gridHeight-1),
            };

            fetch('/inserirPontuacaoNonogram', {
                method: 'POST',
                headers: {
                    'Content-type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            telaDerrota.style['display'] = 'none';
            telaVitoria.style['display'] = 'none';
            generateGrid();
            
        } else {
            alert('Pelo menos 1 vitória!')
        };
    })
}



for (const div of nonogramContainer.querySelector('#grid-sizes').children) {
    div.addEventListener('click', () => {
        if (telaDerrota.style['display'] != 'flex' && telaVitoria.style['display'] != "flex") {
            if (div.querySelector('span').innerHTML == "5X5") {
                grid.style['grid-template-rows'] = "repeat(6, 1fr)"
                grid.style['grid-template-columns'] = "repeat(6, 1fr)"
                gridWidth = 6;
                gridHeight = 6;
            }
            else if (div.querySelector('span').innerHTML == "10X10") {
                grid.style['grid-template-rows'] = "repeat(11, 1fr)"
                grid.style['grid-template-columns'] = "repeat(11, 1fr)"
                gridWidth = 11;
                gridHeight = 11;
            }
            else if (div.querySelector('span').innerHTML == "15X15") {
                grid.style['grid-template-rows'] = "repeat(16, 1fr)"
                grid.style['grid-template-columns'] = "repeat(16, 1fr)"
                gridWidth = 16;
                gridHeight = 16;
            }
            vitorias = 0
            erros = 0
            generateGrid()
        }        
    })
}