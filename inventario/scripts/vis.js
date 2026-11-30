if (document.readyState != 'loading'){
    let buttons = document.querySelectorAll('.maisButton');
    let descricoes = document.querySelectorAll('.maisDiv')
    buttons.forEach((a, b) => {
        a.addEventListener('click', () => {
            if (descricoes[b].style.display == ''){
                descricoes[b].style.display = 'contents'
                a.src = '../images/triangulo-cheio.png'
            } else {
                descricoes[b].style.display = ''
                a.src = '../images/triangulo-vazio.png'
            }
        })
    })
}