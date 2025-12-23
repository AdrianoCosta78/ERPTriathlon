using System.ComponentModel.DataAnnotations;

namespace SOMOSTriERP.DTOs.Auth
{
    public class EsqueceuSenhaDto
    {
        [Required(ErrorMessage = "O email é obrigatório.")]
        [EmailAddress(ErrorMessage = "Email inválido.")]
        public string Email { get; set; } = string.Empty;
    }
}


