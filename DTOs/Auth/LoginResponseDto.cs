namespace SOMOSTriERP.DTOs.Auth
{
    public class LoginResponseDto
    {
        public string Token { get; set; } = string.Empty;
        public string TipoUsuario { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public int UsuarioID { get; set; }
        public int? AtletaID { get; set; }
        public int? TreinadorID { get; set; }
        public string? Mensagem { get; set; }
    }
}


