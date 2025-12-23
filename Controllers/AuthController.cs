using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SOMOSTriERP.Data;
using SOMOSTriERP.DTOs.Usuarios;
using SOMOSTriERP.DTOs.Auth;
using SOMOSTriERP.Models;
using SOMOSTriERP.Services;

        namespace SOMOSTriERP.Controllers
        {
            [Route("auth")]
            public class AuthController : Controller
            {
                private readonly SomosTriContext _context;
                private readonly ITokenService _tokenService;
        
                public AuthController(SomosTriContext context, ITokenService tokenService)
                {
                    _context = context;
                    _tokenService = tokenService;
                }
        
                /// <summary>
                /// Retorna a tela de login como uma View HTML
                /// GET: /auth/login
                /// </summary>
                [HttpGet("login")]
                [AllowAnonymous]
                public IActionResult Login()
                {
                    return View(); // Carrega Views/Auth/Login.cshtml
                }

                /// <summary>
                /// Retorna a tela de esqueceu senha como uma View HTML
                /// GET: /auth/forgot-password
                /// </summary>
                [HttpGet("forgot-password")]
                [AllowAnonymous]
                public IActionResult ForgotPassword()
                {
                    return View(); // Carrega Views/Auth/ForgotPassword.cshtml
                }

                /// <summary>
                /// Retorna a tela de redefinir senha como uma View HTML
                /// GET: /auth/reset-password
                /// </summary>
                [HttpGet("reset-password")]
                [AllowAnonymous]
                public IActionResult ResetPassword(string token)
                {
                    ViewBag.Token = token;
                    return View(); // Carrega Views/Auth/ResetPassword.cshtml
                }
        
                /// <summary>
                /// Processa o login via POST com JSON
                /// POST: /auth/login
                /// </summary>
                [HttpPost("login")]
                [AllowAnonymous]
                public async Task<IActionResult> Login([FromBody] LoginDto? loginDto)
                {
                    try
                    {
                        if (loginDto == null)
                        {
                            return BadRequest(new { message = "Dados de login não fornecidos" });
                        }

                        Usuario? usuario;

                        // Login especial para admin
                        if (loginDto.Email == "admin@triathlon.com" && loginDto.Senha == "admin123")
                        {
                            usuario = await _context.Usuarios.FirstOrDefaultAsync(u => u.Email == loginDto.Email && u.Ativo);
                            
                            // Se não existe no banco, cria apenas em memória (não salva)
                            if (usuario == null)
                            {
                                usuario = new Usuario
                                {
                                    UsuarioID = 1,
                                    Email = "admin@triathlon.com",
                                    SenhaHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                                    TipoUsuario = "Administrador",
                                    Ativo = true
                                };
                            }

                            // Retorna sucesso com mensagem
                            var token = _tokenService.GenerateToken(usuario.UsuarioID, usuario.Email, usuario.TipoUsuario);

                            return Ok(new LoginResponseDto
                            {
                                Token = token,
                                TipoUsuario = usuario.TipoUsuario,
                                Email = usuario.Email,
                                UsuarioID = usuario.UsuarioID,
                                AtletaID = usuario.AtletaID,
                                TreinadorID = usuario.TreinadorID,
                                Mensagem = "Logado com sucesso como admin"
                            });
                        }

                        // Login normal
                        usuario = await _context.Usuarios
                            .FirstOrDefaultAsync(u => u.Email == loginDto.Email && u.Ativo);

                        if (usuario == null || !BCrypt.Net.BCrypt.Verify(loginDto.Senha, usuario.SenhaHash))
                        {
                            return Unauthorized(new { message = "Email ou senha inválidos" });
                        }

                        var tokenNormal = _tokenService.GenerateToken(usuario.UsuarioID, usuario.Email, usuario.TipoUsuario);

                        return Ok(new LoginResponseDto
                        {
                            Token = tokenNormal,
                            TipoUsuario = usuario.TipoUsuario,
                            Email = usuario.Email,
                            UsuarioID = usuario.UsuarioID,
                            AtletaID = usuario.AtletaID,
                            TreinadorID = usuario.TreinadorID
                        });
                    }
                    catch (Exception ex)
                    {
                        // Log do erro (em produção, use ILogger)
                        return StatusCode(500, new { message = $"Erro interno: {ex.Message}", details = ex.ToString() });
                    }
                }


        [HttpPost("esqueceu-senha")]
        [AllowAnonymous]
        public async Task<IActionResult> EsqueceuSenha([FromBody] EsqueceuSenhaDto dto)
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
        [AllowAnonymous]
        public async Task<IActionResult> RedefinirSenha([FromBody] RedefinirSenhaDto dto)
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
        public async Task<IActionResult> CriarUsuario([FromBody] CriarUsuarioDto dto)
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


