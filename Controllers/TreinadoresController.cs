using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SOMOSTriERP.Data;
using SOMOSTriERP.DTOs.Treinadores;
using SOMOSTriERP.Models;

namespace SOMOSTriERP.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class TreinadoresController : ControllerBase
    {
        private readonly SomosTriContext _context;

        public TreinadoresController(SomosTriContext context)
        {
            _context = context;
        }

        // GET: api/Treinadores
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetTreinadores()
        {
            var treinadores = await _context.Treinadores
                .Select(t => new
                {
                    treinadorID = t.TreinadorID,
                    nome = t.Nome,
                    sobrenome = t.Sobrenome,
                    email = t.Email,
                    telefone = t.Telefone,
                    dataNascimento = t.DataNascimento,
                    enderecoLogradouro = t.EnderecoLogradouro,
                    enderecoNumero = t.EnderecoNumero,
                    enderecoBairro = t.EnderecoBairro,
                    enderecoCidade = t.EnderecoCidade,
                    enderecoEstado = t.EnderecoEstado,
                    enderecoPais = t.EnderecoPais,
                    altura = t.Altura,
                    peso = t.Peso,
                    especialidade = t.Especialidade,
                    dataContratacao = t.DataContratacao,
                    temUsuario = _context.Usuarios.Any(u => u.TreinadorID == t.TreinadorID),
                    totalAtletas = _context.Atletas.Count(a => a.TreinadorPrincipalID == t.TreinadorID)
                })
                .ToListAsync();

            return Ok(treinadores);
        }

        // GET: api/Treinadores/5
        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetTreinador(int id)
        {
            var treinador = await _context.Treinadores
                .FirstOrDefaultAsync(t => t.TreinadorID == id);

            if (treinador == null)
            {
                return NotFound(new { message = "Treinador não encontrado" });
            }

            var result = new
            {
                treinadorID = treinador.TreinadorID,
                nome = treinador.Nome,
                sobrenome = treinador.Sobrenome,
                email = treinador.Email,
                telefone = treinador.Telefone,
                dataNascimento = treinador.DataNascimento,
                enderecoLogradouro = treinador.EnderecoLogradouro,
                enderecoNumero = treinador.EnderecoNumero,
                enderecoBairro = treinador.EnderecoBairro,
                enderecoCidade = treinador.EnderecoCidade,
                enderecoEstado = treinador.EnderecoEstado,
                enderecoPais = treinador.EnderecoPais,
                altura = treinador.Altura,
                peso = treinador.Peso,
                especialidade = treinador.Especialidade,
                dataContratacao = treinador.DataContratacao
            };

            return Ok(result);
        }

        // POST: api/Treinadores
        [HttpPost]
        public async Task<ActionResult<Treinador>> PostTreinador([FromBody] CriarTreinadorDto dto)
        {
            // Verificar se o email já existe
            if (await _context.Treinadores.AnyAsync(t => t.Email == dto.Email))
            {
                return BadRequest(new { message = "Email já está em uso" });
            }

            var treinador = new Treinador
            {
                Nome = dto.Nome,
                Sobrenome = dto.Sobrenome,
                Email = dto.Email,
                Telefone = dto.Telefone,
                DataNascimento = dto.DataNascimento,
                EnderecoLogradouro = dto.EnderecoLogradouro,
                EnderecoNumero = dto.EnderecoNumero,
                EnderecoBairro = dto.EnderecoBairro,
                EnderecoCidade = dto.EnderecoCidade,
                EnderecoEstado = dto.EnderecoEstado,
                EnderecoPais = dto.EnderecoPais,
                Altura = dto.Altura,
                Peso = dto.Peso,
                Especialidade = dto.Especialidade,
                DataContratacao = DateTime.Now
            };

            _context.Treinadores.Add(treinador);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTreinador), new { id = treinador.TreinadorID }, new
            {
                message = "Treinador criado com sucesso",
                treinadorID = treinador.TreinadorID
            });
        }

        // PUT: api/Treinadores/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTreinador(int id, [FromBody] CriarTreinadorDto dto)
        {
            var treinador = await _context.Treinadores.FindAsync(id);
            if (treinador == null)
            {
                return NotFound(new { message = "Treinador não encontrado" });
            }

            // Verificar se o email já existe em outro treinador
            if (await _context.Treinadores.AnyAsync(t => t.Email == dto.Email && t.TreinadorID != id))
            {
                return BadRequest(new { message = "Email já está em uso" });
            }

            // Atualizar dados do treinador
            treinador.Nome = dto.Nome;
            treinador.Sobrenome = dto.Sobrenome;
            treinador.Email = dto.Email;
            treinador.Telefone = dto.Telefone;
            treinador.DataNascimento = dto.DataNascimento;
            treinador.EnderecoLogradouro = dto.EnderecoLogradouro;
            treinador.EnderecoNumero = dto.EnderecoNumero;
            treinador.EnderecoBairro = dto.EnderecoBairro;
            treinador.EnderecoCidade = dto.EnderecoCidade;
            treinador.EnderecoEstado = dto.EnderecoEstado;
            treinador.EnderecoPais = dto.EnderecoPais;
            treinador.Altura = dto.Altura;
            treinador.Peso = dto.Peso;
            treinador.Especialidade = dto.Especialidade;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Treinador atualizado com sucesso" });
        }

        // DELETE: api/Treinadores/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTreinador(int id)
        {
            var treinador = await _context.Treinadores.FindAsync(id);
            if (treinador == null)
            {
                return NotFound(new { message = "Treinador não encontrado" });
            }

            // Verificar se o treinador tem usuário associado
            var temUsuario = await _context.Usuarios.AnyAsync(u => u.TreinadorID == id);
            if (temUsuario)
            {
                return BadRequest(new { message = "Não é possível excluir treinador que possui usuário associado" });
            }

            // Verificar se há atletas vinculados
            var temAtletas = await _context.Atletas.AnyAsync(a => a.TreinadorPrincipalID == id);
            if (temAtletas)
            {
                return BadRequest(new { message = "Não é possível excluir treinador que possui atletas vinculados" });
            }

            _context.Treinadores.Remove(treinador);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Treinador excluído com sucesso" });
        }
    }
}

