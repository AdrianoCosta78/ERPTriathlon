using Microsoft.EntityFrameworkCore;
using SOMOSTriERP.Models;

namespace SOMOSTriERP.Data
{
    public class SomosTriContext : DbContext
    {
        public SomosTriContext(DbContextOptions<SomosTriContext> options) : base(options)
        {
        }

        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Atleta> Atletas { get; set; }
        public DbSet<Treinador> Treinadores { get; set; }
        public DbSet<Modalidade> Modalidades { get; set; }
        public DbSet<AtletaModalidade> AtletaModalidades { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configuração da tabela Usuario
            modelBuilder.Entity<Usuario>(entity =>
            {
                entity.ToTable("Usuarios");
                entity.HasKey(e => e.UsuarioID);
                entity.HasIndex(e => e.Email).IsUnique();
                entity.Property(e => e.DataCriacao).HasDefaultValueSql("GETDATE()");
            });

            // Configuração da tabela Atleta
            modelBuilder.Entity<Atleta>(entity =>
            {
                entity.ToTable("Atletas");
                entity.HasKey(e => e.AtletaID);
                entity.HasIndex(e => e.Email).IsUnique();
                entity.HasIndex(e => e.CPF).IsUnique();
                entity.Property(e => e.DataCadastro).HasDefaultValueSql("GETDATE()");
                
                // Configuração dos novos campos decimais
                entity.Property(e => e.Altura).HasPrecision(5, 2);
                entity.Property(e => e.Peso).HasPrecision(5, 2);
            });

                   // Configuração da tabela Treinador
                   modelBuilder.Entity<Treinador>(entity =>
                   {
                       entity.ToTable("Treinadores");
                       entity.HasKey(e => e.TreinadorID);
                       entity.HasIndex(e => e.Email).IsUnique();
                       entity.Property(e => e.DataContratacao).HasDefaultValueSql("GETDATE()");
                       
                       // Configuração dos campos decimais
                       entity.Property(e => e.Altura).HasPrecision(5, 2);
                       entity.Property(e => e.Peso).HasPrecision(5, 2);
                   });

            // Configuração da tabela Modalidade
            modelBuilder.Entity<Modalidade>(entity =>
            {
                entity.ToTable("Modalidades");
                entity.HasKey(e => e.ModalidadeID);
                entity.HasIndex(e => e.NomeModalidade).IsUnique();
            });

            // Configuração da tabela AtletaModalidade (muitos para muitos)
            modelBuilder.Entity<AtletaModalidade>(entity =>
            {
                entity.ToTable("AtletaModalidades");
                entity.HasKey(e => e.AtletaModalidadeID);
                entity.HasIndex(e => new { e.AtletaID, e.ModalidadeID }).IsUnique();
            });

            // Relacionamentos
            modelBuilder.Entity<Usuario>()
                .HasOne(u => u.Atleta)
                .WithOne(a => a.Usuario)
                .HasForeignKey<Usuario>(u => u.AtletaID)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<Usuario>()
                .HasOne(u => u.Treinador)
                .WithOne(t => t.Usuario)
                .HasForeignKey<Usuario>(u => u.TreinadorID)
                .OnDelete(DeleteBehavior.SetNull);

            // Relacionamento Atleta -> Treinador Principal
            modelBuilder.Entity<Atleta>()
                .HasOne(a => a.TreinadorPrincipal)
                .WithMany(t => t.AtletasSupervisionados)
                .HasForeignKey(a => a.TreinadorPrincipalID)
                .OnDelete(DeleteBehavior.SetNull);

            // Relacionamento Atleta <-> Modalidade (muitos para muitos)
            modelBuilder.Entity<AtletaModalidade>()
                .HasOne(am => am.Atleta)
                .WithMany(a => a.AtletaModalidades)
                .HasForeignKey(am => am.AtletaID)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<AtletaModalidade>()
                .HasOne(am => am.Modalidade)
                .WithMany(m => m.AtletaModalidades)
                .HasForeignKey(am => am.ModalidadeID)
                .OnDelete(DeleteBehavior.Cascade);

            // Seed data - Usuário administrador padrão
            var adminPasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123");
            
            modelBuilder.Entity<Usuario>().HasData(
                new Usuario
                {
                    UsuarioID = 1,
                    Email = "admin@triathlon.com",
                    SenhaHash = adminPasswordHash,
                    TipoUsuario = "Administrador",
                    DataCriacao = DateTime.Now,
                    Ativo = true
                }
            );

            // Seed data - Modalidades padrão
            modelBuilder.Entity<Modalidade>().HasData(
                new Modalidade { ModalidadeID = 1, NomeModalidade = "Triathlon" },
                new Modalidade { ModalidadeID = 2, NomeModalidade = "Corrida" },
                new Modalidade { ModalidadeID = 3, NomeModalidade = "Ciclismo" },
                new Modalidade { ModalidadeID = 4, NomeModalidade = "Duathon" }
            );
        }
    }
}

