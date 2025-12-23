using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SOMOSTriERP.Data;

namespace SOMOSTriERP.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ModalidadesController : ControllerBase
    {
        private readonly SomosTriContext _context;

        public ModalidadesController(SomosTriContext context)
        {
            _context = context;
        }

        // GET: api/Modalidades
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetModalidades()
        {
            var modalidades = await _context.Modalidades
                .Select(m => new
                {
                    m.ModalidadeID,
                    m.NomeModalidade
                })
                .ToListAsync();

            return Ok(modalidades);
        }
    }
}


