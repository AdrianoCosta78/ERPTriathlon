// Configuração da API
const API_BASE_URL = window.location.origin;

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
document.addEventListener('DOMContentLoaded', function () {
    checkAuthToken();       // Primeiro: verifica se está vindo da URL
    setupEventListeners();  // Depois: configura os eventos
    initializeApp();        // Por último: carrega login ou dashboard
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
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    const esqueceuSenhaLink = document.getElementById('esqueceu-senha-link');
    if (esqueceuSenhaLink) {
        esqueceuSenhaLink.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = '/auth/forgot-password';
        });
    }

    // Esqueceu senha
    const esqueceuSenhaForm = document.getElementById('esqueceu-senha-form');
    if (esqueceuSenhaForm) {
        esqueceuSenhaForm.addEventListener('submit', handleEsqueceuSenha);
    }
    
    const voltarLoginLink = document.getElementById('voltar-login-link');
    if (voltarLoginLink) {
        voltarLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = '/auth/login';
        });
    }

    // Redefinir senha
    const redefinirSenhaForm = document.getElementById('redefinir-senha-form');
    if (redefinirSenhaForm) {
        redefinirSenhaForm.addEventListener('submit', handleRedefinirSenha);
    }
    
    const voltarLoginLink2 = document.getElementById('voltar-login-link2');
    if (voltarLoginLink2) {
        voltarLoginLink2.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = '/auth/login';
        });
    }

    // Dashboard
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Navegação - Cards e links do menu
    document.querySelectorAll('.nav-link, .card .btn[data-section]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = e.target.getAttribute('data-section');
            if (section) {
                showSection(section);
            }
        });
    });
    
    // Título do header - redireciona para home
    const homeTitle = document.getElementById('home-title');
    if (homeTitle) {
        homeTitle.addEventListener('click', () => {
            showSection('home');
        });
    }

    // Atletas
    const novoAtletaBtn = document.getElementById('novo-atleta-btn');
    if (novoAtletaBtn) {
        novoAtletaBtn.addEventListener('click', () => openAtletaModal());
    }
    
    const atletaForm = document.getElementById('atleta-form');
    if (atletaForm) {
        atletaForm.addEventListener('submit', handleAtletaSubmit);
    }
    
    const cancelAtleta = document.getElementById('cancel-atleta');
    if (cancelAtleta) {
        cancelAtleta.addEventListener('click', closeAtletaModal);
    }
    
    // Campo de deficiência - mostrar/ocultar tipo
    const deficienciaSelect = document.getElementById('atleta-deficiencia');
    if (deficienciaSelect) {
        deficienciaSelect.addEventListener('change', function() {
            const tipoDeficienciaGroup = document.getElementById('atleta-tipo-deficiencia-group');
            const tipoDeficiencia = document.getElementById('atleta-tipo-deficiencia');
            
            if (this.value === 'Sim') {
                if (tipoDeficienciaGroup) tipoDeficienciaGroup.style.display = 'block';
                if (tipoDeficiencia) tipoDeficiencia.required = true;
            } else {
                if (tipoDeficienciaGroup) tipoDeficienciaGroup.style.display = 'none';
                if (tipoDeficiencia) {
                    tipoDeficiencia.required = false;
                    tipoDeficiencia.value = '';
                }
            }
        });
    }

    // Treinadores
    const novoTreinadorBtn = document.getElementById('novo-treinador-btn');
    if (novoTreinadorBtn) {
        novoTreinadorBtn.addEventListener('click', () => openTreinadorModal());
    }
    
    const treinadorForm = document.getElementById('treinador-form');
    if (treinadorForm) {
        treinadorForm.addEventListener('submit', handleTreinadorSubmit);
    }
    
    const cancelTreinador = document.getElementById('cancel-treinador');
    if (cancelTreinador) {
        cancelTreinador.addEventListener('click', closeTreinadorModal);
    }

    // Modais - fechar ao clicar no X
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) {
                modal.classList.remove('active');
            }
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
    if (screens[screenName]) {
        Object.values(screens).forEach(screen => {
            if (screen) screen.classList.remove('active');
        });
        screens[screenName].classList.add('active');
    }
}

function showSection(sectionName) {
    // Atualizar navegação
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    const activeLink = document.querySelector(`[data-section="${sectionName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }

    // Mostrar seção
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    const activeSection = document.getElementById(`${sectionName}-section`);
    if (activeSection) {
        activeSection.classList.add('active');
    }

    // Carregar dados da seção
    if (sectionName === 'atletas') {
        loadAtletas();
    } else if (sectionName === 'treinadores') {
        loadTreinadores();
    }
}

function showDashboard() {
    const userInfo = document.getElementById('user-info');
    if (userInfo && currentUser) {
        userInfo.textContent = `${currentUser.email} (${currentUser.tipoUsuario})`;
    }
    
    if (screens.dashboard) {
        showScreen('dashboard');
    } else {
        // Se não estiver na página do dashboard, redireciona
        window.location.href = '/';
    }
}

function checkAuthToken() {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    
    if (token) {
        const tokenInput = document.getElementById('token-recuperacao');
        if (tokenInput) {
            tokenInput.value = token;
        }
    }
}

// Funções de autenticação
async function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const loginData = {
        Email: formData.get('email'),
        Senha: formData.get('senha')
    };

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData)
        });

        if (!response.ok) {
            let errorMessage = 'Erro ao fazer login';
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorMessage;
            } catch (e) {
                errorMessage = `Erro ${response.status}: ${response.statusText}`;
            }
            showError('login-error', errorMessage);
            return;
        }

        const data = await response.json();

        console.log('Login bem-sucedido!', data);
        
            authToken = data.token;
            currentUser = data;
            
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
        console.log('Token salvo no localStorage. Redirecionando...');
        
        // Redirecionar para a home (dashboard)
        window.location.href = '/Home/Index';
            hideError('login-error');
    } catch (error) {
        console.error('Erro de conexão:', error);
        showError('login-error', `Erro de conexão: ${error.message}. Verifique se o servidor está rodando.`);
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
            setTimeout(() => window.location.href = '/auth/login', 2000);
        } else {
            showError('redefinir-error', data.message || 'Erro ao redefinir senha');
        }
    } catch (error) {
        showError('redefinir-error', 'Erro de conexão. Tente novamente.');
    }
}

function handleLogout(e) {
    e.preventDefault();
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    window.location.href = '/auth/login';
}

// Funções de utilidade
function showError(id, message) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
    }
}

function hideError(id) {
    const el = document.getElementById(id);
    if (el) {
        el.style.display = 'none';
    }
}

function showSuccess(id, message) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
    }
}

// Funções de atletas
async function loadAtletas() {
    try {
        const savedToken = localStorage.getItem('authToken');
        if (!savedToken) {
            console.error('Token não encontrado');
            return;
        }

        const response = await fetch(`${API_BASE_URL}/api/Atletas`, {
            headers: {
                'Authorization': `Bearer ${savedToken}`
            }
        });

        if (!response.ok) {
            console.error('Erro ao carregar atletas:', response.statusText);
            return;
        }

        const atletas = await response.json();
        renderAtletasTable(atletas);
    } catch (error) {
        console.error('Erro de conexão ao carregar atletas:', error);
    }
}

function renderAtletasTable(atletas) {
    const tbody = document.querySelector('#atletas-table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (!atletas || atletas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Nenhum atleta cadastrado</td></tr>';
        return;
    }

    atletas.forEach(atleta => {
        const row = document.createElement('tr');
        
        const modalidades = atleta.modalidades && atleta.modalidades.length > 0
            ? atleta.modalidades.map(m => m.nomeModalidade).join(', ')
            : '-';
        
        const treinador = atleta.treinadorPrincipal 
            ? atleta.treinadorPrincipal.nome 
            : '-';
        
        const dataCadastro = atleta.dataCadastro 
            ? new Date(atleta.dataCadastro).toLocaleDateString('pt-BR')
            : '-';

        row.innerHTML = `
            <td>${atleta.nome} ${atleta.sobrenome}</td>
            <td>${atleta.email}</td>
            <td>${atleta.telefone || '-'}</td>
            <td>${atleta.sexo || '-'}</td>
            <td>${modalidades}</td>
            <td>${treinador}</td>
            <td>${dataCadastro}</td>
            <td>${atleta.temUsuario ? 'Sim' : 'Não'}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editarAtleta(${atleta.atletaID})">Editar</button>
                <button class="btn btn-sm btn-danger" onclick="excluirAtleta(${atleta.atletaID})">Excluir</button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

async function editarAtleta(id) {
    try {
        const savedToken = localStorage.getItem('authToken');
        if (!savedToken) {
            alert('Você precisa estar logado para editar atletas.');
            return;
        }

        console.log('Carregando dados do atleta ID:', id);

        const response = await fetch(`${API_BASE_URL}/api/Atletas/${id}`, {
            headers: {
                'Authorization': `Bearer ${savedToken}`
            }
        });

        if (!response.ok) {
            const error = await response.json();
            alert(error.message || 'Erro ao carregar dados do atleta');
            return;
        }

        const atleta = await response.json();
        console.log('Dados do atleta carregados:', atleta);
        
        // Abrir modal primeiro e aguardar carregamento completo
        await openAtletaModal(id);
        
        // Aguardar um pouco mais para garantir que o modal está totalmente renderizado
        // e que treinadores/modalidades foram carregados
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Preencher formulário com os dados
        populateAtletaForm(atleta);
        
        console.log('Formulário preenchido com dados do atleta');
        
    } catch (error) {
        console.error('Erro ao carregar atleta:', error);
        alert('Erro ao carregar dados do atleta: ' + error.message);
        closeAtletaModal();
    }
}

async function excluirAtleta(id) {
    if (!confirm('Tem certeza que deseja excluir este atleta?')) {
        return;
    }

    try {
        const savedToken = localStorage.getItem('authToken');
        if (!savedToken) return;

        const response = await fetch(`${API_BASE_URL}/api/Atletas/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${savedToken}`
            }
        });

        if (response.ok) {
            alert('Atleta excluído com sucesso!');
            loadAtletas();
        } else {
            const error = await response.json();
            alert(error.message || 'Erro ao excluir atleta');
        }
    } catch (error) {
        console.error('Erro ao excluir atleta:', error);
        alert('Erro ao excluir atleta');
    }
}

function populateAtletaForm(atleta) {
    console.log('Preenchendo formulário com dados do atleta:', atleta);
    
    try {
        // Dados básicos
        const atletaIdField = document.getElementById('atleta-id');
        if (atletaIdField) atletaIdField.value = atleta.atletaID || atleta.atletaId || '';
        
        const nomeField = document.getElementById('atleta-nome');
        if (nomeField) nomeField.value = atleta.nome || '';
        
        const sobrenomeField = document.getElementById('atleta-sobrenome');
        if (sobrenomeField) sobrenomeField.value = atleta.sobrenome || '';
        
        const emailField = document.getElementById('atleta-email');
        if (emailField) emailField.value = atleta.email || '';
        
        const telefoneField = document.getElementById('atleta-telefone');
        if (telefoneField) telefoneField.value = atleta.telefone || '';
        
        const cpfField = document.getElementById('atleta-cpf');
        if (cpfField) cpfField.value = atleta.cpf || '';
        
        const sexoField = document.getElementById('atleta-sexo');
        if (sexoField) sexoField.value = atleta.sexo || '';
        
        const nascimentoField = document.getElementById('atleta-nascimento');
        if (nascimentoField && atleta.dataNascimento) {
            try {
                const date = new Date(atleta.dataNascimento);
                if (!isNaN(date.getTime())) {
                    nascimentoField.value = date.toISOString().split('T')[0];
                }
            } catch (e) {
                console.error('Erro ao formatar data de nascimento:', e);
            }
        }
        
        // Endereço
        const enderecoLogradouro = document.getElementById('atleta-endereco-logradouro');
        if (enderecoLogradouro) enderecoLogradouro.value = atleta.enderecoLogradouro || '';
        
        const enderecoNumero = document.getElementById('atleta-endereco-numero');
        if (enderecoNumero) enderecoNumero.value = atleta.enderecoNumero || '';
        
        const enderecoBairro = document.getElementById('atleta-endereco-bairro');
        if (enderecoBairro) enderecoBairro.value = atleta.enderecoBairro || '';
        
        const enderecoComplemento = document.getElementById('atleta-endereco-complemento');
        if (enderecoComplemento) enderecoComplemento.value = atleta.enderecoComplemento || '';
        
        const enderecoCidade = document.getElementById('atleta-endereco-cidade');
        if (enderecoCidade) enderecoCidade.value = atleta.enderecoCidade || '';
        
        const enderecoEstado = document.getElementById('atleta-endereco-estado');
        if (enderecoEstado) enderecoEstado.value = atleta.enderecoEstado || '';
        
        const enderecoPais = document.getElementById('atleta-endereco-pais');
        if (enderecoPais) enderecoPais.value = atleta.enderecoPais || 'Brasil';
        
        // Dados físicos
        const altura = document.getElementById('atleta-altura');
        if (altura) altura.value = atleta.altura || '';
        
        const peso = document.getElementById('atleta-peso');
        if (peso) peso.value = atleta.peso || '';
        
        // Treinador
        const treinador = document.getElementById('atleta-treinador');
        if (treinador) {
            treinador.value = atleta.treinadorPrincipalID || '';
            console.log('Treinador selecionado:', treinador.value);
        }
        
        // Deficiência
        const deficiencia = document.getElementById('atleta-deficiencia');
        const tipoDeficiencia = document.getElementById('atleta-tipo-deficiencia');
        const tipoDeficienciaGroup = document.getElementById('atleta-tipo-deficiencia-group');
        
        if (deficiencia) {
            deficiencia.value = atleta.deficiencia || '';
            // Disparar evento change para mostrar/ocultar campo tipo
            deficiencia.dispatchEvent(new Event('change'));
            
            // Mostrar/ocultar campo tipo de deficiência
            if (atleta.deficiencia === 'Sim') {
                if (tipoDeficienciaGroup) tipoDeficienciaGroup.style.display = 'block';
                if (tipoDeficiencia) tipoDeficiencia.value = atleta.tipoDeficiencia || '';
            } else {
                if (tipoDeficienciaGroup) tipoDeficienciaGroup.style.display = 'none';
                if (tipoDeficiencia) tipoDeficiencia.value = '';
            }
        }
        
        // Observação
        const observacao = document.getElementById('atleta-observacao');
        if (observacao) observacao.value = atleta.observacao || '';
        
        // Modalidades
        const modalidadesCheckboxes = document.querySelectorAll('input[name="modalidades"]');
        modalidadesCheckboxes.forEach(checkbox => {
            const isChecked = atleta.modalidadesIDs && atleta.modalidadesIDs.includes(parseInt(checkbox.value));
            checkbox.checked = isChecked;
        });
        
        console.log('Formulário preenchido com sucesso!');
    } catch (error) {
        console.error('Erro ao preencher formulário:', error);
        alert('Erro ao preencher formulário: ' + error.message);
    }
}

async function openAtletaModal(atletaId = null) {
    const modal = document.getElementById('atleta-modal');
    const form = document.getElementById('atleta-form');
    const title = document.getElementById('atleta-modal-title');
    
    if (!modal) {
        console.error('Modal de atleta não encontrado!');
        return;
    }
    
    // Abrir modal primeiro
        modal.classList.add('active');
    
    // Aguardar um pouco para garantir que o modal está renderizado
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Resetar campos do formulário MANUALMENTE (sem usar form.reset() para não limpar o select)
    if (form) {
        // Limpar campos manualmente, exceto o select de treinador
        const inputs = form.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="date"], input[type="number"], textarea');
        inputs.forEach(input => {
            if (input.id !== 'atleta-id') { // Não limpar o campo hidden do ID
                input.value = '';
            }
        });
        
        // Limpar selects manualmente, exceto o de treinador
        const selects = form.querySelectorAll('select');
        selects.forEach(select => {
            if (select.id !== 'atleta-treinador') {
                select.selectedIndex = 0;
            }
        });
        
        // Limpar checkboxes
        const checkboxes = form.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
        });
        
        const atletaIdField = document.getElementById('atleta-id');
        if (atletaIdField) atletaIdField.value = atletaId || '';
        
        const paisField = document.getElementById('atleta-endereco-pais');
        if (paisField) paisField.value = 'Brasil';
        
        console.log('Formulário limpo manualmente (select de treinador preservado)');
    }
    
    // Carregar treinadores e modalidades DEPOIS de limpar o formulário
    console.log('=== INICIANDO CARREGAMENTO DE TREINADORES E MODALIDADES ===');
    console.log('Verificando se o select existe antes de carregar...');
    const selectAntes = document.getElementById('atleta-treinador');
    console.log('Select encontrado antes do carregamento:', selectAntes ? 'SIM' : 'NÃO');
    
    const resultadoTreinadores = await loadTreinadores();
    console.log('Resultado do loadTreinadores:', resultadoTreinadores);
    
    await loadModalidades();
    
    // Verificar se os treinadores foram carregados corretamente
    await new Promise(resolve => setTimeout(resolve, 200));
    const selectVerificacao = document.getElementById('atleta-treinador');
    if (selectVerificacao) {
        console.log(`=== VERIFICAÇÃO FINAL ===`);
        console.log(`Select encontrado: ${selectVerificacao.id}`);
        console.log(`Select tem ${selectVerificacao.options.length} opções`);
        console.log(`Resultado da função loadTreinadores: ${resultadoTreinadores}`);
        
        if (selectVerificacao.options.length <= 1) {
            console.warn('⚠️ ATENÇÃO: Select não tem treinadores! Tentando recarregar...');
            // Tentar recarregar mais algumas vezes
            let sucessoFinal = false;
            for (let i = 0; i < 5; i++) {
                console.log(`Tentativa ${i + 1} de recarregar treinadores...`);
                await new Promise(resolve => setTimeout(resolve, 300));
                const sucesso = await loadTreinadores();
                if (sucesso) {
                    console.log('✓ Treinadores carregados com sucesso na tentativa', i + 1);
                    sucessoFinal = true;
                    break;
                } else {
                    console.warn(`Tentativa ${i + 1} falhou`);
                }
            }
            
            // Verificação final
            await new Promise(resolve => setTimeout(resolve, 100));
            const selectFinal = document.getElementById('atleta-treinador');
            if (selectFinal) {
                console.log(`Verificação final - Opções no select: ${selectFinal.options.length}`);
                if (selectFinal.options.length <= 1) {
                    console.error('❌❌❌ FALHA CRÍTICA: Não foi possível carregar treinadores após múltiplas tentativas');
                    console.error('Verifique se há treinadores cadastrados e se a API está funcionando');
                    console.error('Estado atual do select:', {
                        id: selectFinal.id,
                        options: selectFinal.options.length,
                        innerHTML: selectFinal.innerHTML.substring(0, 300)
                    });
                } else {
                    console.log('✓✓✓ Treinadores carregados com sucesso após tentativas!');
                }
            } else {
                console.error('❌ Select não encontrado na verificação final!');
            }
        } else {
            console.log('✓✓✓ Treinadores carregados com sucesso!');
        }
    } else {
        console.error('❌ Select não encontrado na verificação final!');
        console.error('Tentando encontrar novamente...');
        await new Promise(resolve => setTimeout(resolve, 200));
        const selectTentativa = document.getElementById('atleta-treinador');
        if (selectTentativa) {
            console.log('Select encontrado na segunda tentativa!');
            await loadTreinadores();
        } else {
            console.error('Select ainda não encontrado após segunda tentativa');
        }
    }
    
    hideError('atleta-modal-error');
    
    if (atletaId) {
        if (title) title.textContent = 'Editar Atleta';
    } else {
        if (title) title.textContent = 'Novo Atleta';
    }
    
    console.log('Modal aberto para atletaId:', atletaId);
}

async function loadTreinadores() {
    try {
        const savedToken = localStorage.getItem('authToken');
        if (!savedToken) return false;

        const response = await fetch(`${API_BASE_URL}/api/Treinadores`, {
            headers: {
                'Authorization': `Bearer ${savedToken}`
            }
        });

        if (!response.ok) return false;

        const treinadores = await response.json();
        
        if (!Array.isArray(treinadores) || treinadores.length === 0) {
            return false;
        }
        
        // Debug: verificar estrutura dos dados
        console.log('Treinadores recebidos:', treinadores);
        if (treinadores.length > 0) {
            console.log('Primeiro treinador:', treinadores[0]);
            console.log('Campos disponíveis:', Object.keys(treinadores[0]));
        }
        
        const select = document.getElementById('atleta-treinador');
        if (!select) {
            console.error('Select atleta-treinador não encontrado!');
            return false;
        }

        // Limpar opções existentes (exceto a primeira)
        while (select.options.length > 1) {
            select.remove(1);
        }
        
        // Adicionar treinadores
        treinadores.forEach(treinador => {
            // Verificar múltiplas possibilidades de nome do campo (case insensitive)
            const treinadorId = treinador.treinadorID || treinador.treinadorId || treinador.TreinadorID || treinador.id;
            const nome = treinador.nome || treinador.Nome || '';
            const sobrenome = treinador.sobrenome || treinador.Sobrenome || '';
            const nomeCompleto = `${nome} ${sobrenome}`.trim();
            
            if (treinadorId && nomeCompleto) {
                const option = document.createElement('option');
                option.value = treinadorId;
                option.textContent = nomeCompleto;
                select.appendChild(option);
            }
        });
        
        return true;
    } catch (error) {
        console.error('Erro ao carregar treinadores:', error);
        return false;
    }
}

async function loadModalidades() {
    try {
        const savedToken = localStorage.getItem('authToken');
        if (!savedToken) return;

        const response = await fetch(`${API_BASE_URL}/api/Modalidades`, {
            headers: {
                'Authorization': `Bearer ${savedToken}`
            }
        });

        if (response.ok) {
            const modalidades = await response.json();
            const container = document.getElementById('atleta-modalidades');
            if (container) {
                container.innerHTML = '';
                
                modalidades.forEach(modalidade => {
                    const label = document.createElement('label');
                    label.style.display = 'block';
                    label.style.marginBottom = '5px';
                    
                    const checkbox = document.createElement('input');
                    checkbox.type = 'checkbox';
                    checkbox.name = 'modalidades';
                    checkbox.value = modalidade.modalidadeID;
                    checkbox.id = `modalidade-${modalidade.modalidadeID}`;
                    
                    const span = document.createElement('span');
                    span.textContent = modalidade.nomeModalidade;
                    span.style.marginLeft = '5px';
                    
                    label.appendChild(checkbox);
                    label.appendChild(span);
                    container.appendChild(label);
                });
            }
        }
    } catch (error) {
        console.error('Erro ao carregar modalidades:', error);
    }
}


function closeAtletaModal() {
    const modal = document.getElementById('atleta-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

async function handleAtletaSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const atletaId = formData.get('atletaId');
    
    const atletaData = {
        Nome: formData.get('nome'),
        Sobrenome: formData.get('sobrenome'),
        Email: formData.get('email'),
        Telefone: formData.get('telefone') || null,
        CPF: formData.get('cpf') || null,
        DataNascimento: formData.get('dataNascimento') || null,
        EnderecoLogradouro: formData.get('enderecoLogradouro') || null,
        EnderecoNumero: formData.get('enderecoNumero') || null,
        EnderecoBairro: formData.get('enderecoBairro') || null,
        EnderecoComplemento: formData.get('enderecoComplemento') || null,
        EnderecoCidade: formData.get('enderecoCidade') || null,
        EnderecoEstado: formData.get('enderecoEstado') || null,
        EnderecoPais: formData.get('enderecoPais') || null,
        Sexo: formData.get('sexo') || null,
        Altura: formData.get('altura') ? parseFloat(formData.get('altura')) : null,
        Peso: formData.get('peso') ? parseFloat(formData.get('peso')) : null,
        Deficiencia: formData.get('deficiencia') || null,
        TipoDeficiencia: formData.get('tipoDeficiencia') || null,
        Observacao: formData.get('observacao') || null,
        TreinadorPrincipalID: formData.get('treinadorPrincipalID') ? parseInt(formData.get('treinadorPrincipalID')) : null,
        ModalidadesIDs: Array.from(document.querySelectorAll('input[name="modalidades"]:checked')).map(cb => parseInt(cb.value))
    };

    try {
        const savedToken = localStorage.getItem('authToken');
        if (!savedToken) {
            showError('atleta-modal-error', 'Você precisa estar logado para cadastrar atletas.');
            return;
        }

        const url = atletaId 
            ? `${API_BASE_URL}/api/Atletas/${atletaId}`
            : `${API_BASE_URL}/api/Atletas`;
        
        const method = atletaId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${savedToken}`
            },
            body: JSON.stringify(atletaData)
        });

        if (!response.ok) {
            let errorMessage = 'Erro ao salvar atleta';
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorMessage;
            } catch (e) {
                errorMessage = `Erro ${response.status}: ${response.statusText}`;
            }
            showError('atleta-modal-error', errorMessage);
            return;
        }

        const result = await response.json();
        console.log('Atleta salvo com sucesso!', result);
        
        // Fechar modal
        closeAtletaModal();
        
        // Recarregar lista de atletas
        if (typeof loadAtletas === 'function') {
            loadAtletas();
        }
        
        // Mostrar mensagem de sucesso (opcional)
        alert(atletaId ? 'Atleta atualizado com sucesso!' : 'Atleta cadastrado com sucesso!');
        
    } catch (error) {
        console.error('Erro ao salvar atleta:', error);
        showError('atleta-modal-error', `Erro de conexão: ${error.message}. Verifique se o servidor está rodando.`);
    }
}

// ==================== FUNÇÕES DE TREINADORES ====================

async function loadTreinadores() {
    try {
        const savedToken = localStorage.getItem('authToken');
        if (!savedToken) {
            console.error('Token não encontrado');
            return;
        }

        const response = await fetch(`${API_BASE_URL}/api/Treinadores`, {
            headers: {
                'Authorization': `Bearer ${savedToken}`
            }
        });

        if (!response.ok) {
            console.error('Erro ao carregar treinadores:', response.statusText);
            return;
        }

        const treinadores = await response.json();
        renderTreinadoresTable(treinadores);
    } catch (error) {
        console.error('Erro de conexão ao carregar treinadores:', error);
    }
}

function renderTreinadoresTable(treinadores) {
    const tbody = document.querySelector('#treinadores-table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (!treinadores || treinadores.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="17" style="text-align: center;">Nenhum treinador cadastrado</td>';
        tbody.appendChild(row);
        return;
    }

    treinadores.forEach(treinador => {
        const row = document.createElement('tr');
        
        const nomeCompleto = `${treinador.nome || ''} ${treinador.sobrenome || ''}`.trim();
        const telefone = treinador.telefone || '-';
        const dataNascimento = treinador.dataNascimento 
            ? new Date(treinador.dataNascimento).toLocaleDateString('pt-BR')
            : '-';
        const endereco = treinador.enderecoLogradouro || '-';
        const bairro = treinador.enderecoBairro || '-';
        const numero = treinador.enderecoNumero || '-';
        const cidade = treinador.enderecoCidade || '-';
        const estado = treinador.enderecoEstado || '-';
        const pais = treinador.enderecoPais || '-';
        const altura = treinador.altura ? `${treinador.altura}m` : '-';
        const peso = treinador.peso ? `${treinador.peso}kg` : '-';
        const especialidade = treinador.especialidade || '-';
        const dataContratacao = treinador.dataContratacao 
            ? new Date(treinador.dataContratacao).toLocaleDateString('pt-BR')
            : '-';
        const totalAtletas = treinador.totalAtletas || 0;
        const temUsuario = treinador.temUsuario ? 'Sim' : 'Não';

        row.innerHTML = `
            <td>${nomeCompleto}</td>
            <td>${treinador.email}</td>
            <td>${telefone}</td>
            <td>${dataNascimento}</td>
            <td>${endereco}</td>
            <td>${bairro}</td>
            <td>${numero}</td>
            <td>${cidade}</td>
            <td>${estado}</td>
            <td>${pais}</td>
            <td>${altura}</td>
            <td>${peso}</td>
            <td>${especialidade}</td>
            <td>${dataContratacao}</td>
            <td>${totalAtletas}</td>
            <td>${temUsuario}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editarTreinador(${treinador.treinadorID})">Editar</button>
                <button class="btn btn-sm btn-danger" onclick="excluirTreinador(${treinador.treinadorID})">Excluir</button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

async function openTreinadorModal(treinadorId = null) {
    const modal = document.getElementById('treinador-modal');
    const form = document.getElementById('treinador-form');
    const title = document.getElementById('treinador-modal-title');
    
    if (!modal) {
        console.error('Modal de treinador não encontrado!');
        return;
    }
    
    if (form) {
        form.reset();
        const treinadorIdField = document.getElementById('treinador-id');
        if (treinadorIdField) treinadorIdField.value = treinadorId || '';
    }
    
    hideError('treinador-modal-error');
    
    if (treinadorId) {
        if (title) title.textContent = 'Editar Treinador';
        // Não chamar editarTreinador aqui, será chamado externamente
    } else {
        if (title) title.textContent = 'Novo Treinador';
    }
    
    // Abrir modal
    modal.classList.add('active');
    
    console.log('Modal aberto para treinadorId:', treinadorId);
}

function closeTreinadorModal() {
    const modal = document.getElementById('treinador-modal');
    if (modal) {
        modal.classList.remove('active');
    }
    const form = document.getElementById('treinador-form');
    if (form) {
        form.reset();
    }
    hideError('treinador-modal-error');
}

async function editarTreinador(id) {
    try {
        const savedToken = localStorage.getItem('authToken');
        if (!savedToken) {
            alert('Você precisa estar logado para editar treinadores.');
            return;
        }

        console.log('Carregando dados do treinador ID:', id);

        // Abrir modal primeiro e aguardar carregamento completo
        await openTreinadorModal(id);

        // Carregar dados do treinador
        const response = await fetch(`${API_BASE_URL}/api/Treinadores/${id}`, {
            headers: {
                'Authorization': `Bearer ${savedToken}`
            }
        });

        if (!response.ok) {
            const error = await response.json();
            alert(error.message || 'Erro ao carregar dados do treinador');
            closeTreinadorModal();
            return;
        }

        const treinador = await response.json();
        console.log('Dados do treinador carregados:', treinador);
        
        // Aguardar um pouco mais para garantir que o modal está totalmente renderizado
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Preencher formulário com os dados
        populateTreinadorForm(treinador);
        
        console.log('Formulário preenchido com dados do treinador');
        
    } catch (error) {
        console.error('Erro ao carregar treinador:', error);
        alert('Erro ao carregar dados do treinador: ' + error.message);
        closeTreinadorModal();
    }
}

function populateTreinadorForm(treinador) {
    console.log('Preenchendo formulário com dados do treinador:', treinador);
    
    try {
        const treinadorIdField = document.getElementById('treinador-id');
        if (treinadorIdField) treinadorIdField.value = treinador.treinadorID || treinador.treinadorId || '';
        
        const nomeField = document.getElementById('treinador-nome');
        if (nomeField) nomeField.value = treinador.nome || '';
        
        const sobrenomeField = document.getElementById('treinador-sobrenome');
        if (sobrenomeField) sobrenomeField.value = treinador.sobrenome || '';
        
        const emailField = document.getElementById('treinador-email');
        if (emailField) emailField.value = treinador.email || '';
        
        const telefoneField = document.getElementById('treinador-telefone');
        if (telefoneField) telefoneField.value = treinador.telefone || '';
        
        const nascimentoField = document.getElementById('treinador-nascimento');
        if (nascimentoField && treinador.dataNascimento) {
            try {
                const date = new Date(treinador.dataNascimento);
                if (!isNaN(date.getTime())) {
                    nascimentoField.value = date.toISOString().split('T')[0];
                }
            } catch (e) {
                console.error('Erro ao formatar data de nascimento:', e);
            }
        }
        
        // Endereço
        const enderecoLogradouro = document.getElementById('treinador-endereco-logradouro');
        if (enderecoLogradouro) enderecoLogradouro.value = treinador.enderecoLogradouro || '';
        
        const enderecoNumero = document.getElementById('treinador-endereco-numero');
        if (enderecoNumero) enderecoNumero.value = treinador.enderecoNumero || '';
        
        const enderecoBairro = document.getElementById('treinador-endereco-bairro');
        if (enderecoBairro) enderecoBairro.value = treinador.enderecoBairro || '';
        
        const enderecoCidade = document.getElementById('treinador-endereco-cidade');
        if (enderecoCidade) enderecoCidade.value = treinador.enderecoCidade || '';
        
        const enderecoEstado = document.getElementById('treinador-endereco-estado');
        if (enderecoEstado) enderecoEstado.value = treinador.enderecoEstado || '';
        
        const enderecoPais = document.getElementById('treinador-endereco-pais');
        if (enderecoPais) enderecoPais.value = treinador.enderecoPais || 'Brasil';
        
        // Dados físicos
        const altura = document.getElementById('treinador-altura');
        if (altura) altura.value = treinador.altura || '';
        
        const peso = document.getElementById('treinador-peso');
        if (peso) peso.value = treinador.peso || '';
        
        const especialidadeField = document.getElementById('treinador-especialidade');
        if (especialidadeField) especialidadeField.value = treinador.especialidade || '';
        
        console.log('Formulário preenchido com sucesso!');
    } catch (error) {
        console.error('Erro ao preencher formulário:', error);
        alert('Erro ao preencher formulário: ' + error.message);
    }
}

async function handleTreinadorSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const treinadorId = formData.get('treinadorId');
    
    const treinadorData = {
        Nome: formData.get('nome'),
        Sobrenome: formData.get('sobrenome'),
        Email: formData.get('email'),
        Telefone: formData.get('telefone') || null,
        DataNascimento: formData.get('dataNascimento') || null,
        EnderecoLogradouro: formData.get('enderecoLogradouro') || null,
        EnderecoNumero: formData.get('enderecoNumero') || null,
        EnderecoBairro: formData.get('enderecoBairro') || null,
        EnderecoCidade: formData.get('enderecoCidade') || null,
        EnderecoEstado: formData.get('enderecoEstado') || null,
        EnderecoPais: formData.get('enderecoPais') || null,
        Altura: formData.get('altura') ? parseFloat(formData.get('altura')) : null,
        Peso: formData.get('peso') ? parseFloat(formData.get('peso')) : null,
        Especialidade: formData.get('especialidade') || null
    };

    try {
        const savedToken = localStorage.getItem('authToken');
        if (!savedToken) {
            showError('treinador-modal-error', 'Você precisa estar logado para cadastrar treinadores.');
            return;
        }

        const url = treinadorId 
            ? `${API_BASE_URL}/api/Treinadores/${treinadorId}`
            : `${API_BASE_URL}/api/Treinadores`;
        
        const method = treinadorId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${savedToken}`
            },
            body: JSON.stringify(treinadorData)
        });

        if (!response.ok) {
            let errorMessage = 'Erro ao salvar treinador';
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorMessage;
            } catch (e) {
                errorMessage = `Erro ${response.status}: ${response.statusText}`;
            }
            showError('treinador-modal-error', errorMessage);
            return;
        }

        const result = await response.json();
        console.log('Treinador salvo com sucesso!', result);
        
        // Fechar modal
        closeTreinadorModal();
        
        // Recarregar lista de treinadores
        if (typeof loadTreinadores === 'function') {
            loadTreinadores();
        }
        
        // Mostrar mensagem de sucesso
        alert(treinadorId ? 'Treinador atualizado com sucesso!' : 'Treinador cadastrado com sucesso!');
        
    } catch (error) {
        console.error('Erro ao salvar treinador:', error);
        showError('treinador-modal-error', `Erro de conexão: ${error.message}. Verifique se o servidor está rodando.`);
    }
}

async function excluirTreinador(id) {
    if (!confirm('Tem certeza que deseja excluir este treinador?')) {
        return;
    }

    try {
        const savedToken = localStorage.getItem('authToken');
        if (!savedToken) {
            alert('Você precisa estar logado para excluir treinadores.');
            return;
        }

        const response = await fetch(`${API_BASE_URL}/api/Treinadores/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${savedToken}`
            }
        });

        if (response.ok) {
            alert('Treinador excluído com sucesso!');
            loadTreinadores();
        } else {
            const error = await response.json();
            alert(error.message || 'Erro ao excluir treinador');
        }
    } catch (error) {
        console.error('Erro ao excluir treinador:', error);
        alert('Erro ao excluir treinador');
    }
}


