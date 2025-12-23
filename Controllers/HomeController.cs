using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace SOMOSTriERP.Controllers
{
    public class HomeController : Controller
    {
        [AllowAnonymous]
        public IActionResult Index()
        {
            // A autenticação será verificada no lado do cliente via JavaScript
            // O token JWT está armazenado no localStorage
            return View(); // Carrega Views/Home/Index.cshtml
        }
    }
}