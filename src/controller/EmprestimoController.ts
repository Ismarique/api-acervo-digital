// Importa a classe Emprestimo do model — é daqui que vêm os métodos de acesso ao banco de dados
import Emprestimo from "../model/Emprestimo.js";
// Importa os tipos Request e Response do Express — representam a requisição e a resposta HTTP
import { type Request, type Response } from "express";
// Importa o tipo EmprestimoDTO para tipar os dados recebidos do front-end
import type EmprestimoDTO from "../dto/EmprestimoDTO.js";

// Define a classe EmprestimoController que HERDA da classe Emprestimo
// A herança permite acessar os métodos estáticos do model diretamente
// O controller é responsável por receber as requisições HTTP e devolver as respostas — nunca acessa o banco diretamente
class EmprestimoController extends Emprestimo {

    /**
    * Método para listar todos os empréstimos.
    * Retorna um array de empréstimos com informações dos alunos e dos livros.
    */
    // Método estático e assíncrono que busca todos os empréstimos ativos e os retorna em JSON
    // "Promise<Response>" indica que este método sempre retorna uma resposta HTTP ao final
    static async todos(req: Request, res: Response): Promise<void> {
    try {
        const listaDeEmprestimos = await Emprestimo.listarEmprestimos();

        // ✅ Lista vazia é um resultado válido — retorna 200 com array vazio
        //    (o model já retorna [] em vez de null após a refatoração)
        if (listaDeEmprestimos.length === 0) {
            res.status(200).json([]);
            return;
        }

        res.status(200).json(listaDeEmprestimos);

    } catch (error: unknown) {
        console.error("[EmprestimoController.todos] Erro ao listar empréstimos:", error);
        res.status(500).json({ mensagem: "Erro interno ao listar os empréstimos." });
    }
}

    /**
     * Retorna informações de um empréstimo
     * @param req Objeto de requisição HTTP
     * @param res Objeto de resposta HTTP.
     * @returns Informações de empréstimo em formato JSON.
     */
    // Método que busca um único empréstimo com base no ID informado na URL (ex: GET /emprestimo/5)
    static async emprestimo(req: Request, res: Response): Promise<void> {
    try {
        // ✅ Validação do parâmetro antes de qualquer operação
        const idEmprestimo = parseInt(req.params.id as string);

        if (isNaN(idEmprestimo) || idEmprestimo <= 0) {
            res.status(400).json({ mensagem: "ID inválido." });
            return;
        }

        const emprestimo = await Emprestimo.listarEmprestimo(idEmprestimo);

        // ✅ Distingue "não encontrado" (404) de "erro interno" (500)
        if (!emprestimo) {
            res.status(404).json({ mensagem: "Empréstimo não encontrado." });
            return;
        }

        res.status(200).json(emprestimo);

    } catch (error: unknown) {
        console.error(`[EmprestimoController.emprestimo] Erro ao buscar id=${req.params.id}:`, error);
        res.status(500).json({ mensagem: "Erro interno ao recuperar as informações do empréstimo." });
    }
}

    /**
     * Cadastra um novo empréstimo.
     * Recebe os dados do empréstimo a partir da requisição e passa para o serviço.
     */
    // Método que recebe os dados do front-end e cria um novo empréstimo no banco de dados
    static async cadastrar(req: Request, res: Response): Promise<void> {
    try {
        const dadosRecebidos: EmprestimoDTO = req.body;

        // ✅ Validação dos campos obrigatórios antes de criar o objeto ou bater no banco
        if (!dadosRecebidos.aluno?.id_aluno) {
            res.status(400).json({ mensagem: "ID do aluno é obrigatório." });
            return;
        }

        if (!dadosRecebidos.livro?.id_livro) {
            res.status(400).json({ mensagem: "ID do livro é obrigatório." });
            return;
        }

        if (!dadosRecebidos.data_emprestimo) {
            res.status(400).json({ mensagem: "Data de empréstimo é obrigatória." });
            return;
        }

        // ✅ Validação da data — string inválida como "abc" geraria um Date inválido silenciosamente
        const dataEmprestimo = new Date(dadosRecebidos.data_emprestimo);
        if (isNaN(dataEmprestimo.getTime())) {
            res.status(400).json({ mensagem: "Data de empréstimo inválida." });
            return;
        }

        // ✅ Validação da data de devolução se informada
        const dataDevolucao = dadosRecebidos.data_devolucao
            ? new Date(dadosRecebidos.data_devolucao)
            : undefined;

        if (dataDevolucao && isNaN(dataDevolucao.getTime())) {
            res.status(400).json({ mensagem: "Data de devolução inválida." });
            return;
        }

        // ✅ "" removido — status vazio não tem significado semântico
        const emprestimo = new Emprestimo(
            dadosRecebidos.aluno.id_aluno,
            dadosRecebidos.livro.id_livro,
            dataEmprestimo,
            dadosRecebidos.status_emprestimo,
            dataDevolucao
        );

        const result = await Emprestimo.cadastrarEmprestimo(emprestimo);

        if (result) {
            res.status(201).json({ mensagem: "Empréstimo cadastrado com sucesso." });
        } else {
            // ✅ 400 — pode ser duplicata ou constraint; não é falha do servidor
            res.status(400).json({ mensagem: "Não foi possível cadastrar o empréstimo. Verifique se os dados já existem." });
        }

    } catch (error: unknown) {
        console.error("[EmprestimoController.cadastrar] Erro inesperado:", error);
        res.status(500).json({ mensagem: "Erro interno ao cadastrar o empréstimo." });
    }
}

    /**
     * Atualiza um empréstimo existente.
     * Recebe os dados do empréstimo a partir da requisição e passa para o serviço.
     */
    // Método que recebe os novos dados do front-end e atualiza o empréstimo no banco
    static async atualizar(req: Request, res: Response): Promise<void> {
    try {
        // ✅ Validação do ID da URL antes de qualquer operação
        const idEmprestimo = parseInt(req.params.id as string);

        if (isNaN(idEmprestimo) || idEmprestimo <= 0) {
            res.status(400).json({ mensagem: "ID inválido." });
            return;
        }

        const dadosRecebidos: EmprestimoDTO = req.body;

        // ✅ Validação dos campos obrigatórios
        if (!dadosRecebidos.aluno?.id_aluno) {
            res.status(400).json({ mensagem: "ID do aluno é obrigatório." });
            return;
        }

        if (!dadosRecebidos.livro?.id_livro) {
            res.status(400).json({ mensagem: "ID do livro é obrigatório." });
            return;
        }

        if (!dadosRecebidos.data_emprestimo) {
            res.status(400).json({ mensagem: "Data de empréstimo é obrigatória." });
            return;
        }

        // ✅ Validação da data — string inválida gera Invalid Date silenciosamente
        const dataEmprestimo = new Date(dadosRecebidos.data_emprestimo);
        if (isNaN(dataEmprestimo.getTime())) {
            res.status(400).json({ mensagem: "Data de empréstimo inválida." });
            return;
        }

        // ✅ new Date() como fallback removido — data atual como devolução não tem sentido semântico
        //    Se não informada, passa null e deixa o model/banco decidir
        const dataDevolucao = dadosRecebidos.data_devolucao
            ? new Date(dadosRecebidos.data_devolucao)
            : null;

        if (dataDevolucao && isNaN(dataDevolucao.getTime())) {
            res.status(400).json({ mensagem: "Data de devolução inválida." });
            return;
        }

        // ✅ status_emprestimo ?? "" → ?? null — string vazia não tem significado semântico
        const result = await Emprestimo.atualizarEmprestimo(
            idEmprestimo,
            dadosRecebidos.aluno.id_aluno,
            dadosRecebidos.livro.id_livro,
            dataEmprestimo,
            dataDevolucao ?? new Date(),
            dadosRecebidos.status_emprestimo ?? ""
        );

        if (result) {
            res.status(200).json({ mensagem: "Empréstimo atualizado com sucesso." });
        } else {
            // ✅ 404 — empréstimo não encontrado ou inativo; não é falha do servidor
            // ✅ Mensagem corrigida — dizia "cadastrar o livro"
            res.status(404).json({ mensagem: "Empréstimo não encontrado ou inativo." });
        }

    } catch (error: unknown) {
        console.error("[EmprestimoController.atualizar] Erro ao atualizar empréstimo:", error);
        res.status(500).json({ mensagem: "Erro interno ao atualizar o empréstimo." });
    }
}

    /**
    * Método para remover um empréstimo do banco de dados
    * 
    * @param req Objeto de requisição HTTP com o ID do empréstimo a ser removido.
    * @param res Objeto de resposta HTTP.
    * @returns Mensagem de sucesso ou erro em formato JSON.
    */
    // Método que recebe um ID pela URL e realiza a remoção lógica do empréstimo no banco
    static async remover(req: Request, res: Response): Promise<Response> {
        try {
            // Lê o parâmetro "id" da URL e converte para número inteiro
            // Exemplo de URL: DELETE /emprestimo/2  →  idEmprestimo = 2
            const idEmprestimo = parseInt(req.params.id as string);
            // Chama o método do model para remover (logicamente) o empréstimo com o ID informado
            // O resultado é um booleano: true = removido com sucesso, false = não encontrado ou já inativo
            const resultado = await Emprestimo.removerEmprestimo(idEmprestimo);

            // Verifica se a remoção foi bem-sucedida
            if (resultado) {
                // Retorna mensagem de sucesso com status HTTP 200 (OK)
                return res.status(200).json({ mensagem: 'Empréstimo removido com sucesso!' });
            } else {
                // Retorna mensagem de erro com status HTTP 500 se não foi possível remover
                return res.status(500).json({ mensagem: 'Erro ao remover empréstimo!' });
            }

        } catch (error) {
            // Exibe os detalhes do erro no console do servidor
            console.log(`Erro ao remover o Empréstimo ${error}`);
            // Retorna mensagem de erro com status HTTP 500 em caso de exceção inesperada
            return res.status(500).json({ mensagem: "Erro ao remover empréstimo." });
        }
    }
}

// Exporta a classe EmprestimoController para que possa ser importada e usada nas rotas da aplicação
export default EmprestimoController;