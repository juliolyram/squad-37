async function CarregarDados() {
    const resposta = await fetch ('./src/data/dados.json');
    const dados = await resposta.json();
    console.log(dados);
}
CarregarDados();