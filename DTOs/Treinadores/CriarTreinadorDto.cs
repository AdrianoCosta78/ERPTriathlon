using System.ComponentModel.DataAnnotations;

namespace SOMOSTriERP.DTOs.Treinadores
{
    public class CriarTreinadorDto
    {
        [Required(ErrorMessage = "O nome é obrigatório.")]
        [StringLength(255)]
        public string Nome { get; set; } = string.Empty;

        [Required(ErrorMessage = "O sobrenome é obrigatório.")]
        [StringLength(255)]
        public string Sobrenome { get; set; } = string.Empty;

        [Required(ErrorMessage = "O email é obrigatório.")]
        [EmailAddress(ErrorMessage = "Email inválido.")]
        [StringLength(255)]
        public string Email { get; set; } = string.Empty;

        [StringLength(20)]
        public string? Telefone { get; set; }

        public DateTime? DataNascimento { get; set; }

        [StringLength(500)]
        public string? EnderecoLogradouro { get; set; }
        
        [StringLength(50)]
        public string? EnderecoNumero { get; set; }

        [StringLength(255)]
        public string? EnderecoBairro { get; set; }

        [StringLength(255)]
        public string? EnderecoCidade { get; set; }

        [StringLength(2)]
        public string? EnderecoEstado { get; set; }

        [StringLength(100)]
        public string? EnderecoPais { get; set; }

        public decimal? Altura { get; set; }

        public decimal? Peso { get; set; }

        [StringLength(255)]
        public string? Especialidade { get; set; } // Ciclismo, Corrida, Triathlon, Duathon, Natação
    }
}

