-- Script para adicionar novos campos na tabela Atletas
-- Execute este script no SQL Server Management Studio conectado ao banco SOMOSTriERP

USE SOMOSTriERP;
GO

-- Verificar se as colunas já existem antes de adicionar
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Atletas]') AND name = 'EnderecoNumero')
BEGIN
    ALTER TABLE [dbo].[Atletas]
    ADD [EnderecoNumero] NVARCHAR(20) NULL;
    PRINT 'Coluna EnderecoNumero adicionada com sucesso.';
END
ELSE
BEGIN
    PRINT 'Coluna EnderecoNumero já existe.';
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Atletas]') AND name = 'EnderecoBairro')
BEGIN
    ALTER TABLE [dbo].[Atletas]
    ADD [EnderecoBairro] NVARCHAR(255) NULL;
    PRINT 'Coluna EnderecoBairro adicionada com sucesso.';
END
ELSE
BEGIN
    PRINT 'Coluna EnderecoBairro já existe.';
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Atletas]') AND name = 'Deficiencia')
BEGIN
    ALTER TABLE [dbo].[Atletas]
    ADD [Deficiencia] NVARCHAR(3) NULL;
    PRINT 'Coluna Deficiencia adicionada com sucesso.';
END
ELSE
BEGIN
    PRINT 'Coluna Deficiencia já existe.';
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Atletas]') AND name = 'TipoDeficiencia')
BEGIN
    ALTER TABLE [dbo].[Atletas]
    ADD [TipoDeficiencia] NVARCHAR(255) NULL;
    PRINT 'Coluna TipoDeficiencia adicionada com sucesso.';
END
ELSE
BEGIN
    PRINT 'Coluna TipoDeficiencia já existe.';
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Atletas]') AND name = 'Observacao')
BEGIN
    ALTER TABLE [dbo].[Atletas]
    ADD [Observacao] NVARCHAR(1000) NULL;
    PRINT 'Coluna Observacao adicionada com sucesso.';
END
ELSE
BEGIN
    PRINT 'Coluna Observacao já existe.';
END
GO

PRINT 'Script executado com sucesso!';
GO


