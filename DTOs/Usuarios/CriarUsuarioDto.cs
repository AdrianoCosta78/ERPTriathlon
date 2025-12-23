using System.ComponentModel.DataAnnotations;

namespace SOMOSTriERP.DTOs.Usuarios
{
    public class CriarUsuarioDto
    {
        [Required(ErrorMessage = "O email é obrigatório.")]
        [EmailAddress(ErrorMessage = "Email inválido.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "A senha é obrigatória.")]
        [MinLength(6, ErrorMessage = "A senha deve ter no mínimo 6 caracteres.")]
        public string Senha { get; set; } = string.Empty;

        [Required(ErrorMessage = "O tipo de usuário é obrigatório.")]
        public string TipoUsuario { get; set; } = string.Empty;

        public int? AtletaID { get; set; }
        public int? TreinadorID { get; set; }
    }
}


