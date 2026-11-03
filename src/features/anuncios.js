const form = document.getElementById('comunicadoForm');
const listaComunicados = document.getElementById('listaComunicados');
const painelFixados = document.getElementById('painelFixados');
const listaFixados = document.getElementById('listaFixados');
const avisoSucesso = document.getElementById('avisoSucesso');
let temporizadorAviso;

document.addEventListener('DOMContentLoaded', carregarComunicados);

form.addEventListener('submit', function(event) {
    event.preventDefault();

    const titulo = document.getElementById('titulo').value;
    const destinatario = document.getElementById('destinatario').value;
    const mensagem = document.getElementById('mensagem').value;
    const dataAtual = new Date().toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const comunicado = {
        id: Date.now(),
        titulo,
        destinatario,
        mensagem,
        data: dataAtual
    };

    salvarNoLocalStorage(comunicado);

    form.reset();

    carregarComunicados();

    mostrarAviso();
});

function salvarNoLocalStorage(comunicado) {
    let comunicados = JSON.parse(localStorage.getItem('comunicados')) || [];
    comunicados.unshift(comunicado);
    localStorage.setItem('comunicados', JSON.stringify(comunicados));
}

function mostrarAviso() {
    avisoSucesso.style.display = '';
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => {
        avisoSucesso.style.display = 'none';
    }, 4000);
}

function carregarComunicados() {
    listaComunicados.innerHTML = '';
    listaFixados.innerHTML = '';
    let comunicados = JSON.parse(localStorage.getItem('comunicados')) || [];

    if (comunicados.length === 0) {
        listaComunicados.innerHTML = '<p style="color: #777; text-align: center;">Nenhum comunicado publicado no momento.</p>';
        painelFixados.style.display = 'none';
        return;
    }

    painelFixados.style.display = '';

    comunicados.forEach(comunicado => {
        const card = document.createElement('div');
        card.classList.add('comunicado-card');

        card.innerHTML = `
            <h3>${comunicado.titulo}</h3>
            <span class="tag">Destinatário: ${comunicado.destinatario}</span>
            <p>${comunicado.mensagem}</p>
            <span class="data">Publicado em: ${comunicado.data}</span>
        `;

        listaComunicados.appendChild(card);
        listaFixados.appendChild(card.cloneNode(true));
    });
}