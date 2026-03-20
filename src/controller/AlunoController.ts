// Importa a classe Aluno do model — é daqui que vêm os métodos de acesso ao banco de dados
import Aluno from "../model/Aluno.js";
// Importa os tipos Request e Response do Express — representam a requisição e a resposta HTTP
// "type" indica que é uma importação apenas de tipo (só existe em tempo de compilação, não gera código JS)
import { type Request, type Response } from "express";
// Importa o tipo AlunoDTO para tipar os dados recebidos do front-end
import type AlunoDTO from "../dto/AlunoDTO.js";

// Define a classe AlunoController que HERDA da classe Aluno
// Isso permite que o controller acesse diretamente os métodos estáticos do model (listarAlunos, cadastrarAluno, etc.)
// A arquitetura MVC separa responsabilidades: o Model cuida do banco, o Controller cuida das requisições HTTP
class AlunoController extends Aluno {

    /**
     * Lista todos os alunos.
     * @param req Objeto de requisição HTTP.
     * @param res Objeto de resposta HTTP.
     * @returns Lista de alunos em formato JSON.
     */
    // Método estático e assíncrono — recebe a requisição HTTP e devolve a resposta com todos os alunos
    static async todos(req: Request, res: Response) {
        try {
            // Chama o método herdado do model Aluno para buscar todos os alunos ativos no banco
            const listaDeAlunos = await Aluno.listarAlunos();
            // Retorna a lista em formato JSON com status HTTP 200 (OK — requisição bem-sucedida)
            res.status(200).json(listaDeAlunos);
        } catch (error) {
            // Se ocorrer qualquer erro, exibe os detalhes no console do servidor para facilitar o debug
            console.log(`Erro ao acessar método herdado: ${error}`);
            // Retorna uma mensagem de erro em JSON com status HTTP 500 (Internal Server Error)
            res.status(500).json("Erro ao recuperar as informações do aluno.");
        }
    }

    /**
     * Retorna informações de um aluno
     * @param req Objeto de requisição HTTP
     * @param res Objeto de resposta HTTP.
     * @returns Informações de aluno em formato JSON.
     */
    // Método que busca um único aluno com base no ID informado na URL (ex: GET /aluno/5)
    static async aluno(req: Request, res: Response): Promise<void> {
    try {
        // ✅ Validação do parâmetro antes de qualquer operação
        const idAluno = parseInt(req.params.id as string);

        if (isNaN(idAluno) || idAluno <= 0) {
            res.status(400).json({ mensagem: "ID inválido." });
            return;
        }

        const aluno = await Aluno.listarAluno(idAluno);

        // ✅ Distingue "não encontrado" (404) de "erro interno" (500)
        if (!aluno) {
            res.status(404).json({ mensagem: "Aluno não encontrado." });
            return;
        }

        res.status(200).json(aluno);

    } catch (error: unknown) {
        console.error(`[AlunoController.aluno] Erro ao buscar id=${req.params.id}:`, error);
        res.status(500).json({ mensagem: "Erro interno ao recuperar as informações do aluno." });
    }
}

    /**
      * Cadastra um novo aluno.
      * @param req Objeto de requisição HTTP com os dados do aluno.
      * @param res Objeto de resposta HTTP.
      * @returns Mensagem de sucesso ou erro em formato JSON.
      */
    // Método que recebe os dados do front-end e cria um novo aluno no banco de dados
    static async cadastrar(req: Request, res: Response): Promise<void> {
    try {
        const dadosRecebidos: AlunoDTO = req.body;

        // ✅ Valida campos obrigatórios antes de criar o objeto ou bater no banco
        if (!dadosRecebidos.nome?.trim() || !dadosRecebidos.sobrenome?.trim()) {
            res.status(400).json({ mensagem: "Nome e sobrenome são obrigatórios." });
            return;
        }

        if (!dadosRecebidos.email?.trim()) {
            res.status(400).json({ mensagem: "E-mail é obrigatório." });
            return;
        }

        if (!dadosRecebidos.celular?.trim()) {
            res.status(400).json({ mensagem: "Celular é obrigatório." });
            return;
        }

        // ✅ ?? substituído por valores semânticos — "1900-01-01" é um dado falso que
        //    pode contaminar relatórios; se a data não vier, deve ser rejeitado ou null
        const novoAluno = new Aluno(
            dadosRecebidos.nome,
            dadosRecebidos.sobrenome,
            dadosRecebidos.data_nascimento ?? null,
            dadosRecebidos.endereco?.trim() ?? null,
            dadosRecebidos.email,
            dadosRecebidos.celular
        );

        const result = await Aluno.cadastrarAluno(novoAluno);

        if (result) {
            // ✅ 201 Created — correto para criação de recurso
            res.status(201).json({ mensagem: "Aluno cadastrado com sucesso." });
        } else {
            // ✅ 409 Conflict cobre duplicata; 500 cobre falha genérica de banco
            //    Como o model retorna apenas boolean, usamos 400 para indicar
            //    que o recurso não pôde ser criado (pode ser duplicata ou constraint)
            res.status(400).json({ mensagem: "Não foi possível cadastrar o aluno. Verifique se os dados já existem." });
        }

    } catch (error: unknown) {
        console.error("[AlunoController.cadastrar] Erro inesperado:", error);
        res.status(500).json({ mensagem: "Erro interno ao cadastrar o aluno." });
    }
}

    /**
     * Remove um aluno.
     * @param req Objeto de requisição HTTP com o ID do aluno a ser removido.
     * @param res Objeto de resposta HTTP.
     * @returns Mensagem de sucesso ou erro em formato JSON.
     */
    // Método que recebe um ID pela URL e realiza a remoção lógica do aluno no banco
    // "Promise<Response>" indica que este método sempre retorna uma resposta HTTP ao final
   static async remover(req: Request, res: Response): Promise<void> {
    try {
        // ✅ Validação do parâmetro antes de qualquer operação
        const idAluno = parseInt(req.params.id as string);

        if (isNaN(idAluno) || idAluno <= 0) {
            res.status(400).json({ mensagem: "ID inválido." });
            return;
        }

        const result = await Aluno.removerAluno(idAluno);

        if (result) {
            // ✅ 200 OK — correto para remoção lógica (o recurso ainda existe, só foi desativado)
            // ✅ 204 No Content seria correto para DELETE físico (sem corpo na resposta)
            res.status(200).json({ mensagem: "Aluno removido com sucesso." });
        } else {
            // ✅ 404 — aluno não encontrado ou já inativo
            res.status(404).json({ mensagem: "Aluno não encontrado ou já inativo." });
        }

    } catch (error: unknown) {
        console.error("[AlunoController.remover] Erro ao remover aluno:", error);
        res.status(500).json({ mensagem: "Erro interno ao remover o aluno." });
    }
}

    /**
     * Método para atualizar o cadastro de um aluno.
     * 
     * @param req Objeto de requisição do Express, contendo os dados atualizados do aluno
     * @param res Objeto de resposta do Express
     * @returns Retorna uma resposta HTTP indicando sucesso ou falha na atualização
     */
    // Método que recebe os novos dados do front-end e atualiza o cadastro do aluno no banco
   static async atualizar(req: Request, res: Response): Promise<void> {
    try {
        // ✅ Validação do ID da URL antes de qualquer operação
        const idAluno = parseInt(req.params.id as string);

        if (isNaN(idAluno) || idAluno <= 0) {
            res.status(400).json({ mensagem: "ID inválido." });
            return;
        }

        const dadosRecebidos: AlunoDTO = req.body;

        // ✅ Validação dos campos obrigatórios
        if (!dadosRecebidos.nome?.trim() || !dadosRecebidos.sobrenome?.trim()) {
            res.status(400).json({ mensagem: "Nome e sobrenome são obrigatórios." });
            return;
        }

        if (!dadosRecebidos.email?.trim()) {
            res.status(400).json({ mensagem: "E-mail é obrigatório." });
            return;
        }

        if (!dadosRecebidos.celular?.trim()) {
            res.status(400).json({ mensagem: "Celular é obrigatório." });
            return;
        }

        // ✅ new Date("1900-01-01") removido — data falsa contamina o banco
        // ✅ '' → null no endereco — ausência e string vazia são coisas diferentes
        const aluno = new Aluno(
            dadosRecebidos.nome,
            dadosRecebidos.sobrenome,
            dadosRecebidos.data_nascimento ?? null,
            dadosRecebidos.endereco?.trim() ?? null,
            dadosRecebidos.email,
            dadosRecebidos.celular
        );

        // ✅ ID definido a partir da URL — não do body (evita que o cliente altere o ID)
        aluno.setIdAluno(idAluno);

        const result = await Aluno.atualizarAluno(aluno);

        if (result) {
            res.status(200).json({ mensagem: "Cadastro atualizado com sucesso." });
        } else {
            // ✅ 404 — aluno não encontrado ou inativo; não é falha do servidor
            res.status(404).json({ mensagem: "Aluno não encontrado ou inativo." });
        }

    } catch (error: unknown) {
        console.error("[AlunoController.atualizar] Erro ao atualizar aluno:", error);
        res.status(500).json({ mensagem: "Erro interno ao atualizar o aluno." });
    }
}
}

// Exporta a classe AlunoController para que possa ser importada e usada nas rotas da aplicação
export default AlunoController;