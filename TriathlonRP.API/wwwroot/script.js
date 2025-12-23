// Configuração da API
const API_BASE_URL = 'http://localhost:5001';

// Estado da aplicação
let currentUser = null;
let authToken = null;
let modalidades = [];
let treinadores = [];

// Elementos DOM
const screens = {
    login: document.getElementById('login-screen'),
    esqueceuSenha: document.getElementById('esqueceu-senha-screen'),
    redefinirSenha: document.getElementById('redefinir-senha-screen'),
    dashboard: document.getElementById('dashboard-screen')
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    checkAuthToken();
});

function initializeApp() {
    // Verificar se há token salvo
    const savedToken = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('currentUser');
    
    if (savedToken && savedUser) {
        authToken = savedToken;
        currentUser = JSON.parse(savedUser);
        showDashboard();
    } else {
        showScreen('login');
    }
}

function setupEventListeners() {
    // Login
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('esqueceu-senha-link').addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('esqueceuSenha');
    });

    // Esqueceu senha
    document.getElementById('esqueceu-senha-form').addEventListener('submit', handleEsqueceuSenha);
    document.getElementById('voltar-login-link').addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('login');
    });

    // Redefinir senha
    document.getElementById('redefinir-senha-form').addEventListener('submit', handleRedefinirSenha);
    document.getElementById('voltar-login-link2').addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('login');
    });

    // Dashboard
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    
    // Navegação
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = e.target.getAttribute('data-section');
            showSection(section);
        });
    });

    // Atletas
    document.getElementById('novo-atleta-btn').addEventListener('click', () => openAtletaModal());
    document.getElementById('atleta-form').addEventListener('submit', handleAtletaSubmit);
    document.getElementById('cancel-atleta').addEventListener('click', closeAtletaModal);

    // Usuários
    document.getElementById('novo-usuario-btn').addEventListener('click', () => openUsuarioModal());
    document.getElementById('usuario-form').addEventListener('submit', handleUsuarioSubmit);
    document.getElementById('cancel-usuario').addEventListener('click', closeUsuarioModal);
    document.getElementById('usuario-tipo').addEventListener('change', handleTipoUsuarioChange);

    // Modais - fechar ao clicar no X
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            modal.classList.remove('active');
        });
    });

    // Fechar modal ao clicar fora
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

function showSection(sectionName) {
    // Atualizar navegação
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

    // Mostrar seção
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(`${sectionName}-section`).classList.add('active');

    // Carregar dados da seção
    if (sectionName === 'atletas') {
        loadAtletas();
    }
}

function showDashboard() {
    showScreen('dashboard');
    document.getElementById('user-info').textContent = `${currentUser.email} (${currentUser.tipoUsuario})`;
    loadAtletas();
    loadModalidades();
    loadTreinadores();
}

function checkAuthToken() {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    
    if (token) {
        document.getElementById('token-recuperacao').value = token;
        showScreen('redefinirSenha');
    }
}

// Funções de autenticação
async function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const loginData = {
        email: formData.get('email'),
        senha: formData.get('senha')
    };

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData)
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.Token;
            currentUser = data;
            
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            showDashboard();
            hideError('login-error');
        } else {
            showError('login-error', data.message || 'Erro ao fazer login');
        }
    } catch (error) {
        showError('login-error', 'Erro de conexão. Tente novamente.');
    }
}

async function handleEsqueceuSenha(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const email = formData.get('email');

    try {
        const response = await fetch(`${API_BASE_URL}/auth/esqueceu-senha`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (response.ok) {
            showSuccess('recuperacao-success', `Token de recuperação: ${data.token}`);
            hideError('recuperacao-error');
        } else {
            showError('recuperacao-error', data.message || 'Erro ao enviar email');
        }
    } catch (error) {
        showError('recuperacao-error', 'Erro de conexão. Tente novamente.');
    }
}

async function handleRedefinirSenha(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const novaSenha = formData.get('novaSenha');
    const confirmarSenha = formData.get('confirmarSenha');
    const token = formData.get('token');

    if (novaSenha !== confirmarSenha) {
        showError('redefinir-error', 'As senhas não coincidem');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/auth/redefinir-senha`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token, novaSenha })
        });

        const data = await response.json();

        if (response.ok) {
            showSuccess('redefinir-success', 'Senha redefinida com sucesso!');
            hideError('redefinir-error');
            setTimeout(() => showScreen('login'), 2000);
        } else {
            showError('redefinir-error', data.message || 'Erro ao redefinir senha');
        }
    } catch (error) {
        showError('redefinir-error', 'Erro de conexão. Tente novamente.');
    }
}

function handleLogout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    showScreen('login');
}

// Funções de atletas
async function loadAtletas() {
    try {
        const response = await fetch(`${API_BASE_URL}/atletas`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const atletas = await response.json();
            renderAtletasTable(atletas);
        } else {
            console.error('Erro ao carregar atletas');
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
    }
}

function renderAtletasTable(atletas) {
    const tbody = document.querySelector('#atletas-table tbody');
    tbody.innerHTML = '';

    atletas.forEach(atleta => {
        const row = document.createElement('tr');
        
        // Formatação das modalidades
        const modalidadesText = atleta.modalidades && atleta.modalidades.length > 0 
            ? atleta.modalidades.map(m => `<span class="modalidade-tag">${m}</span>`).join('')
            : '-';
        
        // Formatação da data
        const dataFormatada = new Date(atleta.dataCadastro).toLocaleDateString('pt-BR');
        
        row.innerHTML = `
            <td>${atleta.nome} ${atleta.sobrenome}</td>
            <td>${atleta.email}</td>
            <td>${atleta.telefone || '-'}</td>
            <td>${atleta.sexo || '-'}</td>
            <td>${modalidadesText}</td>
            <td>${atleta.treinadorPrincipalNome || '-'}</td>
            <td>${dataFormatada}</td>
            <td>${atleta.temUsuario ? '<span style="color: green;">Sim</span>' : '<span style="color: red;">Não</span>'}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editAtleta(${atleta.atletaID})">Editar</button>
                <button class="btn btn-sm btn-danger" onclick="deleteAtleta(${atleta.atletaID})">Excluir</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function loadModalidades() {
    try {
        const response = await fetch(`${API_BASE_URL}/modalidades`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            modalidades = await response.json();
            renderModalidadesCheckboxes();
        }
    } catch (error) {
        console.error('Erro ao carregar modalidades:', error);
    }
}

function renderModalidadesCheckboxes() {
    const container = document.getElementById('atleta-modalidades');
    container.innerHTML = '';

    modalidades.forEach(modalidade => {
        const checkboxItem = document.createElement('div');
        checkboxItem.className = 'checkbox-item';
        
        checkboxItem.innerHTML = `
            <input type="checkbox" id="modalidade-${modalidade.modalidadeID}" 
                   name="modalidades" value="${modalidade.modalidadeID}">
            <label for="modalidade-${modalidade.modalidadeID}">${modalidade.nomeModalidade}</label>
        `;
        
        container.appendChild(checkboxItem);
    });
}

async function loadTreinadores() {
    try {
        const response = await fetch(`${API_BASE_URL}/treinadores`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            treinadores = await response.json();
            renderTreinadoresSelect();
        }
    } catch (error) {
        console.error('Erro ao carregar treinadores:', error);
    }
}

function renderTreinadoresSelect() {
    const select = document.getElementById('atleta-treinador');
    
    // Limpar opções existentes (exceto a primeira)
    while (select.children.length > 1) {
        select.removeChild(select.lastChild);
    }

    treinadores.forEach(treinador => {
        const option = document.createElement('option');
        option.value = treinador.treinadorID;
        option.textContent = `${treinador.nome} ${treinador.sobrenome}`;
        select.appendChild(option);
    });
}

function openAtletaModal(atletaId = null) {
    const modal = document.getElementById('atleta-modal');
    const form = document.getElementById('atleta-form');
    const title = document.getElementById('atleta-modal-title');
    
    form.reset();
    hideError('atleta-modal-error');
    
    if (atletaId) {
        title.textContent = 'Editar Atleta';
        loadAtletaData(atletaId);
    } else {
        title.textContent = 'Novo Atleta';
        document.getElementById('atleta-id').value = '';
    }
    
    modal.classList.add('active');
}

async function loadAtletaData(atletaId) {
    try {
        const response = await fetch(`${API_BASE_URL}/atletas/${atletaId}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const atleta = await response.json();
            populateAtletaForm(atleta);
        }
    } catch (error) {
        console.error('Erro ao carregar dados do atleta:', error);
    }
}

function populateAtletaForm(atleta) {
    document.getElementById('atleta-id').value = atleta.atletaID;
    document.getElementById('atleta-nome').value = atleta.nome;
    document.getElementById('atleta-sobrenome').value = atleta.sobrenome;
    document.getElementById('atleta-email').value = atleta.email;
    document.getElementById('atleta-telefone').value = atleta.telefone || '';
    document.getElementById('atleta-cpf').value = atleta.cpf || '';
    document.getElementById('atleta-sexo').value = atleta.sexo || '';
    
    // Data de nascimento
    if (atleta.dataNascimento) {
        const date = new Date(atleta.dataNascimento);
        document.getElementById('atleta-nascimento').value = date.toISOString().split('T')[0];
    }
    
    // Endereço
    document.getElementById('atleta-endereco-logradouro').value = atleta.enderecoLogradouro || '';
    document.getElementById('atleta-endereco-complemento').value = atleta.enderecoComplemento || '';
    document.getElementById('atleta-endereco-cidade').value = atleta.enderecoCidade || '';
    document.getElementById('atleta-endereco-estado').value = atleta.enderecoEstado || '';
    document.getElementById('atleta-endereco-pais').value = atleta.enderecoPais || '';
    
    // Dados físicos
    document.getElementById('atleta-altura').value = atleta.altura || '';
    document.getElementById('atleta-peso').value = atleta.peso || '';
    
    // Treinador
    document.getElementById('atleta-treinador').value = atleta.treinadorPrincipalID || '';
    
    // Modalidades - marcar checkboxes
    document.querySelectorAll('input[name="modalidades"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    if (atleta.modalidades) {
        atleta.modalidades.forEach(modalidadeNome => {
            const modalidade = modalidades.find(m => m.nomeModalidade === modalidadeNome);
            if (modalidade) {
                const checkbox = document.getElementById(`modalidade-${modalidade.modalidadeID}`);
                if (checkbox) checkbox.checked = true;
            }
        });
    }
}


