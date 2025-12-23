using System.ComponentModel.DataAnnotations;

namespace SOMOSTriERP.Models
{
    public class Usuario
    {
        public int UsuarioID { get; set; }
        
        [Required]
        [StringLength(255)]
        public string Email { get; set; } = string.Empty;
        
        [Required]
        public string SenhaHash { get; set; } = string.Empty;
        
        [Required]
        [StringLength(50)]
        public string TipoUsuario { get; set; } = string.Empty; // "Administrador", "Treinador", "Atleta"
        
        public DateTime DataCriacao { get; set; } = DateTime.Now;
        
        public bool Ativo { get; set; } = true;
        
        public string? TokenRecuperacao { get; set; }
        
        public DateTime? TokenRecuperacaoExpira { get; set; }
        
        // Relacionamentos
        public int? AtletaID { get; set; }
        public Atleta? Atleta { get; set; }
        
        public int? TreinadorID { get; set; }
        public Treinador? Treinador { get; set; }
    }
    
    public class Atleta
    {
        public int AtletaID { get; set; }
        
        [Required]
        [StringLength(255)]
        public string Nome { get; set; } = string.Empty;
        
        [Required]
        [StringLength(255)]
        public string Sobrenome { get; set; } = string.Empty;
        
        public DateTime? DataNascimento { get; set; }
        
        [StringLength(14)]
        public string? CPF { get; set; }
        
        [Required]
        [StringLength(255)]
        public string Email { get; set; } = string.Empty;
        
        [StringLength(20)]
        public string? Telefone { get; set; }
        
        // Novos campos de Endereço
        [StringLength(500)]
        public string? EnderecoLogradouro { get; set; }
        
        [StringLength(20)]
        public string? EnderecoNumero { get; set; }
        
        [StringLength(255)]
        public string? EnderecoBairro { get; set; }
        
        [StringLength(255)]
        public string? EnderecoComplemento { get; set; }
        
        [StringLength(255)]
        public string? EnderecoCidade { get; set; }
        
        [StringLength(2)]
        public string? EnderecoEstado { get; set; }
        
        [StringLength(100)]
        public string? EnderecoPais { get; set; }
        
        // Novos campos de Detalhes Físicos
        [StringLength(10)]
        public string? Sexo { get; set; } // "Masculino", "Feminino"
        
        public decimal? Altura { get; set; } // em metros
        
        public decimal? Peso { get; set; } // em kg
        
        // Campos de Deficiência
        [StringLength(3)]
        public string? Deficiencia { get; set; } // "Sim", "Não"
        
        [StringLength(255)]
        public string? TipoDeficiencia { get; set; }
        
        // Campo de Observação
        [StringLength(1000)]
        public string? Observacao { get; set; }
        
        // Relacionamento com Treinador Principal
        public int? TreinadorPrincipalID { get; set; }
        public Treinador? TreinadorPrincipal { get; set; }
        
        public DateTime DataCadastro { get; set; } = DateTime.Now;
        
        // Relacionamentos
        public Usuario? Usuario { get; set; }
        public ICollection<AtletaModalidade> AtletaModalidades { get; set; } = new List<AtletaModalidade>();
    }
    
    public class Treinador
    {
        public int TreinadorID { get; set; }
        
        [Required]
        [StringLength(255)]
        public string Nome { get; set; } = string.Empty;
        
        [Required]
        [StringLength(255)]
        public string Sobrenome { get; set; } = string.Empty;
        
        [Required]
        [StringLength(255)]
        public string Email { get; set; } = string.Empty;
        
        [StringLength(20)]
        public string? Telefone { get; set; }
        
        public DateTime? DataNascimento { get; set; }
        
        // Endereço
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
        
        // Dados físicos
        public decimal? Altura { get; set; } // em metros
        
        public decimal? Peso { get; set; } // em kg
        
        [StringLength(255)]
        public string? Especialidade { get; set; } // Ciclismo, Corrida, Triathlon, Duathon, Natação
        
        public DateTime DataContratacao { get; set; } = DateTime.Now;
        
        // Relacionamentos
        public Usuario? Usuario { get; set; }
        public ICollection<Atleta> AtletasSupervisionados { get; set; } = new List<Atleta>();
    }
    
    public class Modalidade
    {
        public int ModalidadeID { get; set; }
        
        [Required]
        [StringLength(100)]
        public string NomeModalidade { get; set; } = string.Empty;
        
        // Relacionamentos
        public ICollection<AtletaModalidade> AtletaModalidades { get; set; } = new List<AtletaModalidade>();
    }
    
    public class AtletaModalidade
    {
        public int AtletaModalidadeID { get; set; }
        
        public int AtletaID { get; set; }
        public Atleta Atleta { get; set; } = null!;
        
        public int ModalidadeID { get; set; }
        public Modalidade Modalidade { get; set; } = null!;
    }
}

