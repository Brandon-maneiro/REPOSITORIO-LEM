document.getElementById('imagem').addEventListener('change', (evt) => {
    if (evt.target.files[0]){
        
        let img = new FileReader()
        img.onload = () => {
            document.getElementById('img').src = img.result;
        }
        img.readAsDataURL(evt.target.files[0])
    } else {
        document.getElementById('img').src = "../images/img.png"
    }
})