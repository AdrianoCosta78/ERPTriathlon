using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SOMOSTriERP.Data;
using SOMOSTriERP.DTOs.Atletas;
using SOMOSTriERP.Models;

namespace SOMOSTriERP.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AtletasController : ControllerBase
    {
        private readonly SomosTriContext _context;

        public AtletasController(SomosTriContext context)
        {
            _context = context;
        }

        // GET: api/Atletas
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetAtletas()
        {
            var atletas = await _context.Atletas
                .Include(a => a.TreinadorPrincipal)
                .Include(a => a.AtletaModalidades)
                    .ThenInclude(am => am.Modalidade)
                .Select(a => new
                {
                    atletaID = a.AtletaID,
                    nome = a.Nome,
                    sobrenome = a.Sobrenome,
                    email = a.Email,
                    telefone = a.Telefone,
                    cpf = a.CPF,
                    dataNascimento = a.DataNascimento,
                    sexo = a.Sexo,
                    altura = a.Altura,
                    peso = a.Peso,
                    dataCadastro = a.DataCadastro,
                    treinadorPrincipal = a.TreinadorPrincipal != null ? new
                    {
                        treinadorID = a.TreinadorPrincipal.TreinadorID,
                        nome = $"{a.TreinadorPrincipal.Nome} {a.TreinadorPrincipal.Sobrenome}"
                    } : null,
                    modalidades = a.AtletaModalidades.Select(am => new
                    {
                        modalidadeID = am.Modalidade.ModalidadeID,
                        nomeModalidade = am.Modalidade.NomeModalidade
                    }).ToList(),
                    temUsuario = _context.Usuarios.Any(u => u.AtletaID == a.AtletaID)
                })
                .ToListAsync();

            return Ok(atletas);
        }

        // GET: api/Atletas/5
        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetAtleta(int id)
        {
            var atleta = await _context.Atletas
                .Include(a => a.TreinadorPrincipal)
                .Include(a => a.AtletaModalidades)
                    .ThenInclude(am => am.Modalidade)
                .FirstOrDefaultAsync(a => a.AtletaID == id);

            if (atleta == null)
            {
                return NotFound(new { message = "Atleta não encontrado" });
            }

            var result = new
            {
                atletaID = atleta.AtletaID,
                nome = atleta.Nome,
                sobrenome = atleta.Sobrenome,
                email = atleta.Email,
                telefone = atleta.Telefone,
                cpf = atleta.CPF,
                dataNascimento = atleta.DataNascimento,
                enderecoLogradouro = atleta.EnderecoLogradouro,
                enderecoNumero = atleta.EnderecoNumero,
                enderecoBairro = atleta.EnderecoBairro,
                enderecoComplemento = atleta.EnderecoComplemento,
                enderecoCidade = atleta.EnderecoCidade,
                enderecoEstado = atleta.EnderecoEstado,
                enderecoPais = atleta.EnderecoPais,
                sexo = atleta.Sexo,
                altura = atleta.Altura,
                peso = atleta.Peso,
                deficiencia = atleta.Deficiencia,
                tipoDeficiencia = atleta.TipoDeficiencia,
                observacao = atleta.Observacao,
                dataCadastro = atleta.DataCadastro,
                treinadorPrincipalID = atleta.TreinadorPrincipalID,
                modalidadesIDs = atleta.AtletaModalidades.Select(am => am.ModalidadeID).ToList()
            };

            return Ok(result);
        }

        // POST: api/Atletas
        [HttpPost]
        public async Task<ActionResult<Atleta>> PostAtleta([FromBody] CriarAtletaDto dto)
        {
            // Verificar se o email já existe
            if (await _context.Atletas.AnyAsync(a => a.Email == dto.Email))
            {
                return BadRequest(new { message = "Email já está em uso" });
            }

            // Verificar se o CPF já existe (se fornecido)
            if (!string.IsNullOrEmpty(dto.CPF) && await _context.Atletas.AnyAsync(a => a.CPF == dto.CPF))
            {
                return BadRequest(new { message = "CPF já está em uso" });
            }

            // Verificar se o treinador existe (se fornecido)
            if (dto.TreinadorPrincipalID.HasValue)
            {
                var treinador = await _context.Treinadores.FindAsync(dto.TreinadorPrincipalID.Value);
                if (treinador == null)
                {
                    return BadRequest(new { message = "Treinador não encontrado" });
                }
            }

            var atleta = new Atleta
            {
                Nome = dto.Nome,
                Sobrenome = dto.Sobrenome,
                Email = dto.Email,
                Telefone = dto.Telefone,
                CPF = dto.CPF,
                DataNascimento = dto.DataNascimento,
                EnderecoLogradouro = dto.EnderecoLogradouro,
                EnderecoNumero = dto.EnderecoNumero,
                EnderecoBairro = dto.EnderecoBairro,
                EnderecoComplemento = dto.EnderecoComplemento,
                EnderecoCidade = dto.EnderecoCidade,
                EnderecoEstado = dto.EnderecoEstado,
                EnderecoPais = dto.EnderecoPais,
                Sexo = dto.Sexo,
                Altura = dto.Altura,
                Peso = dto.Peso,
                Deficiencia = dto.Deficiencia,
                TipoDeficiencia = dto.TipoDeficiencia,
                Observacao = dto.Observacao,
                TreinadorPrincipalID = dto.TreinadorPrincipalID,
                DataCadastro = DateTime.Now
            };

            _context.Atletas.Add(atleta);
            await _context.SaveChangesAsync();

            // Adicionar modalidades se fornecidas
            if (dto.ModalidadesIDs != null && dto.ModalidadesIDs.Any())
            {
                foreach (var modalidadeId in dto.ModalidadesIDs)
                {
                    var modalidade = await _context.Modalidades.FindAsync(modalidadeId);
                    if (modalidade != null)
                    {
                        _context.AtletaModalidades.Add(new AtletaModalidade
                        {
                            AtletaID = atleta.AtletaID,
                            ModalidadeID = modalidadeId
                        });
                    }
                }
                await _context.SaveChangesAsync();
            }

            return CreatedAtAction(nameof(GetAtleta), new { id = atleta.AtletaID }, new
            {
                message = "Atleta criado com sucesso",
                atletaID = atleta.AtletaID
            });
        }

        // PUT: api/Atletas/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutAtleta(int id, [FromBody] CriarAtletaDto dto)
        {
            var atleta = await _context.Atletas.FindAsync(id);
            if (atleta == null)
            {
                return NotFound(new { message = "Atleta não encontrado" });
            }

            // Verificar se o email já existe em outro atleta
            if (await _context.Atletas.AnyAsync(a => a.Email == dto.Email && a.AtletaID != id))
            {
                return BadRequest(new { message = "Email já está em uso" });
            }

            // Verificar se o CPF já existe em outro atleta (se fornecido)
            if (!string.IsNullOrEmpty(dto.CPF) && await _context.Atletas.AnyAsync(a => a.CPF == dto.CPF && a.AtletaID != id))
            {
                return BadRequest(new { message = "CPF já está em uso" });
            }

            // Atualizar dados do atleta
            atleta.Nome = dto.Nome;
            atleta.Sobrenome = dto.Sobrenome;
            atleta.Email = dto.Email;
            atleta.Telefone = dto.Telefone;
            atleta.CPF = dto.CPF;
            atleta.DataNascimento = dto.DataNascimento;
            atleta.EnderecoLogradouro = dto.EnderecoLogradouro;
            atleta.EnderecoNumero = dto.EnderecoNumero;
            atleta.EnderecoBairro = dto.EnderecoBairro;
            atleta.EnderecoComplemento = dto.EnderecoComplemento;
            atleta.EnderecoCidade = dto.EnderecoCidade;
            atleta.EnderecoEstado = dto.EnderecoEstado;
            atleta.EnderecoPais = dto.EnderecoPais;
            atleta.Sexo = dto.Sexo;
            atleta.Altura = dto.Altura;
            atleta.Peso = dto.Peso;
            atleta.Deficiencia = dto.Deficiencia;
            atleta.TipoDeficiencia = dto.TipoDeficiencia;
            atleta.Observacao = dto.Observacao;
            atleta.TreinadorPrincipalID = dto.TreinadorPrincipalID;

            // Atualizar modalidades
            var modalidadesExistentes = await _context.AtletaModalidades
                .Where(am => am.AtletaID == id)
                .ToListAsync();
            _context.AtletaModalidades.RemoveRange(modalidadesExistentes);

            if (dto.ModalidadesIDs != null && dto.ModalidadesIDs.Any())
            {
                foreach (var modalidadeId in dto.ModalidadesIDs)
                {
                    var modalidade = await _context.Modalidades.FindAsync(modalidadeId);
                    if (modalidade != null)
                    {
                        _context.AtletaModalidades.Add(new AtletaModalidade
                        {
                            AtletaID = id,
                            ModalidadeID = modalidadeId
                        });
                    }
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Atleta atualizado com sucesso" });
        }

        // DELETE: api/Atletas/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAtleta(int id)
        {
            var atleta = await _context.Atletas.FindAsync(id);
            if (atleta == null)
            {
                return NotFound(new { message = "Atleta não encontrado" });
            }

            // Verificar se o atleta tem usuário associado
            var temUsuario = await _context.Usuarios.AnyAsync(u => u.AtletaID == id);
            if (temUsuario)
            {
                return BadRequest(new { message = "Não é possível excluir atleta que possui usuário associado" });
            }

            _context.Atletas.Remove(atleta);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Atleta excluído com sucesso" });
        }
    }
}

