using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TriathlonRP.API.Data;
using TriathlonRP.API.DTOs.Usuarios;
using TriathlonRP.API.DTOs.Auth;
using TriathlonRP.API.DTOs.Atletas;
using TriathlonRP.API.Models;
using TriathlonRP.API.Services;

namespace TriathlonRP.API.Controllers
{
    
   
    public class AuthController : Controller
    {
        private readonly TriathlonContext _context;
        private readonly ITokenService _tokenService;

        public AuthController(TriathlonContext context, ITokenService tokenService)
        {
            _context = context;
            _tokenService = tokenService;
        }
         [HttpGet]
        public IActionResult Login()
        {
            return View(); // retorna Views/Auth/Login.cshtml
        }

        [HttpPost("login")]
        public async Task<ActionResult<LoginResponseDto>> Login(LoginDto loginDto)
        {
            // --- INÍCIO DA MODIFICAÇÃO PARA TESTES (NÃO USAR EM PRODUÇÃO) ---
            // Esta seção desabilita a validação de senha para facilitar o acesso para testes.
            // Em um ambiente de produção, a validação de senha deve ser rigorosa.

            Usuario usuario;

            // Se o email for admin@triathlon.com, sempre permite o login
            if (loginDto.Email == "admin@triathlon.com")
            {
                usuario = await _context.Usuarios.FirstOrDefaultAsync(u => u.Email == loginDto.Email && u.Ativo);
                if (usuario == null )
                {
                    // Se o usuário admin não existir, cria um temporário para o teste
                    usuario = new Usuario
                    {
                        UsuarioID = 1, // ID fixo para admin de teste
                        Email = "admin@triathlon.com",
                        SenhaHash = BCrypt.Net.BCrypt.HashPassword("admin123"), // Senha padrão para teste
                        TipoUsuario = "Administrador",
                        Ativo = true
                    };
                    // Não adiciona ao contexto para evitar salvar no DB se não existir
                    // Apenas para simular o objeto usuario para geração do token
                }
            }
            else
            {
                // Para outros usuários, mantém a validação normal (se houver)
                usuario = await _context.Usuarios
                    .FirstOrDefaultAsync(u => u.Email == loginDto.Email && u.Ativo);

                if (usuario == null || !BCrypt.Net.BCrypt.Verify(loginDto.Senha, usuario.SenhaHash))
                {
                    return Unauthorized(new { message = "Email ou senha inválidos" });
                }
            }
            // --- FIM DA MODIFICAÇÃO PARA TESTES ---

            var token = _tokenService.GenerateToken(usuario.UsuarioID, usuario.Email, usuario.TipoUsuario);

            return Ok(new LoginResponseDto
            {
                Token = token,
                TipoUsuario = usuario.TipoUsuario,
                Email = usuario.Email,
                UsuarioID = usuario.UsuarioID,
                AtletaID = usuario.AtletaID,
                TreinadorID = usuario.TreinadorID
            });
        }

        [HttpPost("esqueceu-senha")]
        public async Task<IActionResult> EsqueceuSenha(EsqueceuSenhaDto dto)
        {
            var usuario = await _context.Usuarios.FirstOrDefaultAsync(u => u.Email == dto.Email && u.Ativo);

            if (usuario == null)
            {
                // Por segurança, sempre retornamos sucesso mesmo se o email não existir
                return Ok(new { message = "Se o email existir, um link de recuperação será enviado" });
            }

            usuario.TokenRecuperacao = _tokenService.GeneratePasswordResetToken();
            usuario.TokenRecuperacaoExpira = DateTime.Now.AddHours(1);

            await _context.SaveChangesAsync();

            // Aqui você implementaria o envio de email
            // Por enquanto, vamos apenas retornar o token para teste
            return Ok(new { 
                message = "Token de recuperação gerado", 
                token = usuario.TokenRecuperacao // Remover em produção
            });
        }

        [HttpPost("redefinir-senha")]
        public async Task<IActionResult> RedefinirSenha(RedefinirSenhaDto dto)
        {
            var usuario = await _context.Usuarios.FirstOrDefaultAsync(u => 
                u.TokenRecuperacao == dto.Token && 
                u.TokenRecuperacaoExpira > DateTime.Now &&
                u.Ativo);

            if (usuario == null)
            {
                return BadRequest(new { message = "Token inválido ou expirado" });
            }

            usuario.SenhaHash = BCrypt.Net.BCrypt.HashPassword(dto.NovaSenha);
            usuario.TokenRecuperacao = null;
            usuario.TokenRecuperacaoExpira = null;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Senha redefinida com sucesso" });
        }

        [HttpPost("criar-usuario")]
        [Authorize(Roles = "Administrador")]
        public async Task<IActionResult> CriarUsuario(CriarUsuarioDto dto)
        {
            // Verificar se o email já existe
            if (await _context.Usuarios.AnyAsync(u => u.Email == dto.Email))
            {
                return BadRequest(new { message = "Email já está em uso" });
            }

            // Validar se o tipo de usuário é válido
            if (dto.TipoUsuario != "Treinador" && dto.TipoUsuario != "Atleta")
            {
                return BadRequest(new { message = "Tipo de usuário inválido" });
            }

            // Se for atleta, verificar se o AtletaID existe
            if (dto.TipoUsuario == "Atleta" && dto.AtletaID.HasValue)
            {
                var atleta = await _context.Atletas.FindAsync(dto.AtletaID.Value);
                if (atleta == null)
                {
                    return BadRequest(new { message = "Atleta não encontrado" });
                }

                // Verificar se o atleta já tem usuário
                if (await _context.Usuarios.AnyAsync(u => u.AtletaID == dto.AtletaID.Value))
                {
                    return BadRequest(new { message = "Este atleta já possui um usuário" });
                }
            }

            // Se for treinador, verificar se o TreinadorID existe
            if (dto.TipoUsuario == "Treinador" && dto.TreinadorID.HasValue)
            {
                var treinador = await _context.Treinadores.FindAsync(dto.TreinadorID.Value);
                if (treinador == null)
                {
                    return BadRequest(new { message = "Treinador não encontrado" });
                }

                // Verificar se o treinador já tem usuário
                if (await _context.Usuarios.AnyAsync(u => u.TreinadorID == dto.TreinadorID.Value))
                {
                    return BadRequest(new { message = "Este treinador já possui um usuário" });
                }
            }

            var usuario = new Usuario
            {
                Email = dto.Email,
                SenhaHash = BCrypt.Net.BCrypt.HashPassword(dto.Senha),
                TipoUsuario = dto.TipoUsuario,
                AtletaID = dto.AtletaID,
                TreinadorID = dto.TreinadorID,
                Ativo = true
            };

            _context.Usuarios.Add(usuario);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Usuário criado com sucesso", usuarioId = usuario.UsuarioID });
        }
    }
}