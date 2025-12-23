using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using SOMOSTriERP.Services;
using SOMOSTriERP.Data;


var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNameCaseInsensitive = true;
    });

// Configure Entity Framework
builder.Services.AddDbContext<SomosTriContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection") ?? "Server=(localdb)\\mssqllocaldb;Database=SOMOSTriERP;Trusted_Connection=true;TrustServerCertificate=true"));

// Configure JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"] ?? "MinhaChaveSecretaSuperSegura123456789";
var key = Encoding.ASCII.GetBytes(jwtKey);

builder.Services.AddAuthentication(x =>
{
    x.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    x.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(x =>
{
    x.RequireHttpsMetadata = false;
    x.SaveToken = true;
    x.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "SOMOSTRIERP",
        ValidAudience = builder.Configuration["Jwt:Audience"] ?? "SOMOSTRIERP",
        ClockSkew = TimeSpan.Zero
    };
});

// Add services
builder.Services.AddScoped<ITokenService, TokenService>();

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Enable CORS
app.UseRouting();
//app.UseCors("AllowAll");
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

// Ensure database is created
using (var scope = app.Services.CreateScope())
{
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    var context = scope.ServiceProvider.GetRequiredService<SomosTriContext>();
    
    try
    {
        var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
        logger.LogInformation("=== INICIALIZAÇÃO DO BANCO DE DADOS ===");
        logger.LogInformation("Connection String: {ConnectionString}", connectionString);
        
        // Verifica se consegue conectar
        var canConnect = context.Database.CanConnect();
        logger.LogInformation("Pode conectar ao servidor: {CanConnect}", canConnect);
        
        if (!canConnect)
        {
            logger.LogWarning("Não foi possível conectar. Tentando criar o banco de dados...");
            context.Database.EnsureCreated();
            logger.LogInformation("✓ Banco de dados SOMOSTriERP criado com sucesso!");
        }
        else
        {
            // Verifica se as tabelas existem tentando acessar uma
            try
            {
                var usuarioCount = context.Usuarios.Count();
                logger.LogInformation("Tabelas já existem no banco. Total de usuários: {Count}", usuarioCount);
            }
            catch (Exception ex)
            {
                logger.LogWarning("Tabelas não encontradas ({Message}). Criando tabelas...", ex.Message);
                context.Database.EnsureCreated();
                logger.LogInformation("✓ Tabelas criadas com sucesso!");
            }
        }
        
        // Verifica se o usuário admin existe
        var adminExists = context.Usuarios.Any(u => u.Email == "admin@triathlon.com");
        if (!adminExists)
        {
            logger.LogInformation("Usuário admin não encontrado. Dados iniciais serão inseridos na primeira execução.");
        }
        else
        {
            logger.LogInformation("✓ Usuário admin encontrado no banco.");
        }
        
        // Verificar e adicionar novas colunas na tabela Atletas se necessário
        try
        {
            logger.LogInformation("Verificando e atualizando estrutura da tabela Atletas...");
            
            var novasColunasAtletas = new[]
            {
                ("EnderecoNumero", "NVARCHAR(20)"),
                ("EnderecoBairro", "NVARCHAR(255)"),
                ("Deficiencia", "NVARCHAR(3)"),
                ("TipoDeficiencia", "NVARCHAR(255)"),
                ("Observacao", "NVARCHAR(1000)")
            };
            
            var connection = context.Database.GetDbConnection();
            if (connection.State != System.Data.ConnectionState.Open)
            {
                await connection.OpenAsync();
            }
            
            foreach (var (nomeColuna, tipoColuna) in novasColunasAtletas)
            {
                try
                {
                    using var command = connection.CreateCommand();
                    command.CommandText = $@"
                        IF NOT EXISTS (
                            SELECT * FROM sys.columns 
                            WHERE object_id = OBJECT_ID(N'[dbo].[Atletas]') 
                            AND name = '{nomeColuna}'
                        )
                        BEGIN
                            ALTER TABLE [dbo].[Atletas] 
                            ADD [{nomeColuna}] {tipoColuna} NULL;
                        END";
                    
                    await command.ExecuteNonQueryAsync();
                    logger.LogInformation("Coluna {NomeColuna} verificada/atualizada.", nomeColuna);
                }
                catch (Exception colEx)
                {
                    logger.LogWarning("Erro ao verificar/adicionar coluna {NomeColuna}: {Message}", nomeColuna, colEx.Message);
                }
            }
            
            logger.LogInformation("✓ Estrutura da tabela Atletas atualizada!");
        }
        catch (Exception ex)
        {
            logger.LogWarning("Erro ao atualizar estrutura da tabela Atletas: {Message}", ex.Message);
        }
        
        // Verificar e adicionar novas colunas na tabela Treinadores se necessário
        try
        {
            logger.LogInformation("Verificando e atualizando estrutura da tabela Treinadores...");
            
            var novasColunasTreinadores = new[]
            {
                ("DataNascimento", "DATETIME"),
                ("EnderecoLogradouro", "NVARCHAR(500)"),
                ("EnderecoNumero", "NVARCHAR(50)"),
                ("EnderecoBairro", "NVARCHAR(255)"),
                ("EnderecoCidade", "NVARCHAR(255)"),
                ("EnderecoEstado", "NVARCHAR(2)"),
                ("EnderecoPais", "NVARCHAR(100)"),
                ("Altura", "DECIMAL(5,2)"),
                ("Peso", "DECIMAL(5,2)")
            };
            
            var connection = context.Database.GetDbConnection();
            if (connection.State != System.Data.ConnectionState.Open)
            {
                await connection.OpenAsync();
            }
            
            foreach (var (nomeColuna, tipoColuna) in novasColunasTreinadores)
            {
                try
                {
                    using var command = connection.CreateCommand();
                    command.CommandText = $@"
                        IF NOT EXISTS (
                            SELECT * FROM sys.columns 
                            WHERE object_id = OBJECT_ID(N'[dbo].[Treinadores]') 
                            AND name = '{nomeColuna}'
                        )
                        BEGIN
                            ALTER TABLE [dbo].[Treinadores] 
                            ADD [{nomeColuna}] {tipoColuna} NULL;
                        END";
                    
                    await command.ExecuteNonQueryAsync();
                    logger.LogInformation("Coluna {NomeColuna} verificada/atualizada na tabela Treinadores.", nomeColuna);
                }
                catch (Exception colEx)
                {
                    logger.LogWarning("Erro ao verificar/adicionar coluna {NomeColuna} na tabela Treinadores: {Message}", nomeColuna, colEx.Message);
                }
            }
            
            if (connection.State == System.Data.ConnectionState.Open)
            {
                await connection.CloseAsync();
            }
            
            logger.LogInformation("✓ Estrutura da tabela Treinadores atualizada!");
        }
        catch (Exception ex)
        {
            logger.LogWarning("Erro ao atualizar estrutura da tabela Treinadores: {Message}", ex.Message);
        }
        
        logger.LogInformation("=== BANCO DE DADOS PRONTO ===");
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "❌ ERRO ao inicializar o banco de dados: {Message}", ex.Message);
        logger.LogError("Stack Trace: {StackTrace}", ex.StackTrace);
        
        // Tenta criar o banco mesmo com erro
        try
        {
            logger.LogWarning("Tentando criar o banco de dados novamente...");
            context.Database.EnsureCreated();
            logger.LogInformation("✓ Banco de dados criado após tratamento de erro!");
        }
        catch (Exception ex2)
        {
            logger.LogError(ex2, "❌ ERRO CRÍTICO: Não foi possível criar o banco de dados: {Message}", ex2.Message);
        }
    }
}

app.Run();


