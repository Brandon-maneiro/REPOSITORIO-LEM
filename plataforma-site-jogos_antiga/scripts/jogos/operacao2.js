const operacaoContainer = document.getElementById('operacao-container');
const visorDiv = operacaoContainer.querySelector('#visor-div');

let randomResult = document.createElement('div');
let quantidadeDivs = 3;

function createOperacao() {
    visorDiv.innerHTML = ""

    for (let x = 0; x < 2; x++) {
        div = document.createElement('input');
        div.type = 'text';
        div.maxLength = '2';
        if (x == 1){
            div.maxLength = '1';    
        }        
        visorDiv.appendChild(div);
    }

    for (let x = 0; x < quantidadeDivs; x++) {
        let div;
        if (visorDiv.lastElementChild.tagName == 'INPUT') {
            div = document.createElement('div');
            div.innerHTML = innerHTML = Math.floor(Math.random() * 100) + 1;
        } else {
            div = document.createElement('input');
            div.type = 'text';
            div.maxLength = '1';
        }
        visorDiv.appendChild(div);
    }

    
    randomResult.innerHTML = Math.floor(Math.random() * 100) + 1;

    const equal = document.createElement('div');
    equal.innerHTML = '=';

    visorDiv.appendChild(equal);
    visorDiv.appendChild(randomResult);
}

createOperacao();

operacaoContainer.querySelector('#confirmar-button').addEventListener('click', () => {
    let operacao = '';
    for (const div of visorDiv.children) {
        if (div.innerHTML == '=') {
            break;
        }
        if (div.value) {
            operacao += div.value;
        } else {
            operacao += div.innerHTML;
        }
    }
    if (eval(operacao) == randomResult.innerHTML) {
        alert('ACERTOU!');
        createOperacao();
    } else {
        alert(eval(operacao) + " Não é igual a " + randomResult.innerHTML + "!");
    }
})
