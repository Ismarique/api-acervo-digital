// Importa o tipo AlunoDTO, que define a "forma" dos dados de um aluno (como um molde/contrato)
import type AlunoDTO from "../dto/AlunoDTO.js";
// Importa a classe DatabaseModel, responsável por gerenciar a conexão com o banco de dados
import { DatabaseModel } from "./DatabaseModel.js";

// Cria uma instância do DatabaseModel e acessa o pool de conexões com o banco de dados
// O "pool" é um conjunto de conexões reutilizáveis, mais eficiente que abrir/fechar uma por vez
const database = new DatabaseModel().pool;

// Define a classe Aluno, que representa um aluno no sistema
class Aluno {

    // Atributo privado: ID único do aluno no banco de dados (começa em 0, pois ainda não foi salvo)
    private id_aluno: number = 0;
    // Atributo privado: Registro Acadêmico do aluno (começa vazio)
    private ra: string = "";
    // Atributo privado: Primeiro nome do aluno
    private nome: string;
    // Atributo privado: Sobrenome do aluno
    private sobrenome: string;
    // Atributo privado: Data de nascimento do aluno
    private data_nascimento: Date;
    // Atributo privado: Endereço residencial do aluno
    private endereco: string;
    // Atributo privado: E-mail do aluno
    private email: string;
    // Atributo privado: Número de celular do aluno
    private celular: string;
    // Atributo privado: Status do aluno (true = ativo, false = inativo/removido)
    private status_aluno: boolean = true;

    // Construtor: método especial chamado automaticamente ao criar um novo objeto Aluno
    // Os parâmetros com "_" na frente são uma convenção para diferenciar dos atributos da classe
    constructor(
        _nome: string,           // Nome obrigatório
        _sobrenome: string,      // Sobrenome obrigatório
        _data_nascimento: Date,  // Data de nascimento obrigatória
        _endereco: string,       // Endereço obrigatório
        _email: string,          // E-mail obrigatório
        _celular?: string        // Celular opcional (o "?" indica que pode ser omitido)
    ) {
        // Atribui o valor recebido ao atributo interno da classe
        this.nome = _nome;
        this.sobrenome = _sobrenome;
        this.data_nascimento = _data_nascimento;
        this.endereco = _endereco;
        this.email = _email;
        // Se _celular foi informado, usa esse valor; senão, usa string vazia ("")
        // O operador "??" é chamado de "nullish coalescing" — retorna o lado direito se o esquerdo for null/undefined
        this.celular = _celular ?? "";
    }

    // ==================== GETTERS E SETTERS ====================
    // Getters e setters são métodos públicos que permitem ler/alterar atributos privados com segurança

    // Getter: retorna o ID do aluno
    public getIdAluno(): number {
        return this.id_aluno;
    }

    // Setter: define um novo valor para o ID do aluno
    public setIdAluno(id_aluno: number): void {
        this.id_aluno = id_aluno;
    }

    // Getter: retorna o RA do aluno
    public getRa(): string {
        return this.ra;
    }

    // Setter: define um novo valor para o RA do aluno
    public setRa(ra: string): void {
        this.ra = ra;
    }

    // Getter: retorna o nome do aluno
    public getNome(): string {
        return this.nome;
    }

    // Setter: define um novo valor para o nome do aluno
    public setNome(nome: string): void {
        this.nome = nome;
    }

    // Getter: retorna o sobrenome do aluno
    public getSobrenome(): string {
        return this.sobrenome;
    }

    // Setter: define um novo valor para o sobrenome do aluno
    public setSobrenome(sobrenome: string): void {
        this.sobrenome = sobrenome;
    }

    // Getter: retorna a data de nascimento do aluno
    public getDataNascimento(): Date {
        return this.data_nascimento;
    }

    // Setter: define uma nova data de nascimento para o aluno
    public setDataNascimento(data_nascimento: Date): void {
        this.data_nascimento = data_nascimento;
    }

    // Getter: retorna o endereço do aluno
    public getEndereco(): string {
        return this.endereco;
    }

    // Setter: define um novo endereço para o aluno
    public setEndereco(endereco: string): void {
        this.endereco = endereco;
    }

    // Getter: retorna o e-mail do aluno
    public getEmail(): string {
        return this.email;
    }

    // Setter: define um novo e-mail para o aluno
    public setEmail(email: string): void {
        this.email = email;
    }

    // Getter: retorna o celular do aluno
    public getCelular(): string {
        return this.celular;
    }

    // Setter: define um novo número de celular para o aluno
    public setCelular(celular: string): void {
        this.celular = celular;
    }

    // Getter duplicado do RA (mesma função que getRa acima — provavelmente um erro de duplicidade no código original)
    public getRA(): string {
        return this.ra;
    }

    // Setter duplicado do RA (mesma função que setRa acima)
    public setRA(ra: string): void {
        this.ra = ra;
    }

    // Getter: retorna o status do aluno (true = ativo, false = inativo)
    public getStatusAluno(): boolean {
        return this.status_aluno;
    }

    // Setter: define um novo status para o aluno
    public setStatusAluno(status_aluno: boolean): void {
        this.status_aluno = status_aluno;
    }

    // ==================== MÉTODOS ESTÁTICOS (operações no banco de dados) ====================
    // Métodos "static" pertencem à classe, não ao objeto — são chamados como Aluno.listarAlunos()

    /**
     * Retorna uma lista com todos os alunos cadastrados no banco de dados
     * 
     * @returns Lista com todos os alunos cadastrados no banco de dados
     */
    // "async" indica que este método é assíncrono — ele pode "esperar" por operações demoradas (como banco de dados)
    // Retorna uma Promise que, quando resolvida, contém um Array de AlunoDTO ou null
    // ✅ Colunas explícitas: evita trazer dados desnecessários e protege contra
//    mudanças futuras no schema que quebrariam silenciosamente com SELECT *
private static readonly ALUNO_COLUMNS = `
    id_aluno, ra, nome, sobrenome,
    data_nascimento, endereco, email, celular, status_aluno
`;

// ✅ Extrai o mapeamento para um método privado reutilizável
//    Evita duplicação de código entre listarAlunos e listarAluno
private static mapRowToDTO(row: Record<string, unknown>): AlunoDTO {
    return {
        id_aluno:        row.id_aluno        as number,
        ra:              row.ra              as string,
        nome:            row.nome            as string,
        sobrenome:       row.sobrenome       as string,
        data_nascimento: row.data_nascimento as Date,
        endereco:        row.endereco        as string,
        email:           row.email           as string,
        celular:         row.celular         as string,
        status_aluno:    row.status_aluno    as boolean,
    };
}

static async listarAlunos(): Promise<AlunoDTO[]> {
    // ✅ Retorna array vazio [] em vez de null — mais seguro para o consumidor
    //    (evita null checks espalhados por toda a aplicação)
    try {
        const query = `
            SELECT ${Aluno.ALUNO_COLUMNS}
            FROM aluno
            WHERE status_aluno = TRUE
            ORDER BY nome, sobrenome
        `;

        const { rows } = await database.query(query);

        // ✅ map() em vez de forEach + push — mais idiomático e cria
        //    um novo array sem efeitos colaterais
        return rows.map(Aluno.mapRowToDTO);

    } catch (error) {
        // ✅ Log estruturado com contexto — muito mais fácil de rastrear em produção
        console.error("[Aluno.listarAlunos] Erro ao consultar o banco:", error);
        return [];
    }
}

static async listarAluno(id_aluno: number): Promise<AlunoDTO | null> {
    try {
        // ✅ Validação de entrada antes de bater no banco
        //    Evita queries inúteis com IDs inválidos
        if (!Number.isInteger(id_aluno) || id_aluno <= 0) {
            console.warn(`[Aluno.listarAluno] ID inválido recebido: ${id_aluno}`);
            return null;
        }

        const query = `
            SELECT ${Aluno.ALUNO_COLUMNS}
            FROM aluno
            WHERE id_aluno = $1
              AND status_aluno = TRUE
        `;

        const { rows } = await database.query(query, [id_aluno]);

        // ✅ Checagem explícita antes de acessar rows[0]
        //    Sem isso, rows[0].nome lança TypeError se o aluno não existir
        if (rows.length === 0) {
            return null;
        }

        return Aluno.mapRowToDTO(rows[0]);

    } catch (error) {
        console.error(`[Aluno.listarAluno] Erro ao consultar id=${id_aluno}:`, error);
        return null;
    }
}
    /**
    * Cadastra um novo aluno no banco de dados
    * @param aluno Objeto Aluno contendo as informações a serem cadastradas
    * @returns Boolean indicando se o cadastro foi bem-sucedido
    */
    // Recebe um objeto Aluno completo e tenta inseri-lo no banco de dados
    static async cadastrarAluno(aluno: Aluno): Promise<boolean> {
    try {
        const queryInsertAluno = `
            INSERT INTO Aluno (nome, sobrenome, data_nascimento, endereco, email, celular)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id_aluno
        `;

        const result = await database.query(queryInsertAluno, [
            aluno.getNome().trim().toUpperCase(),
            aluno.getSobrenome().trim().toUpperCase(),
            aluno.getDataNascimento(),
            aluno.getEndereco()?.trim().toUpperCase() ?? null,
            aluno.getEmail().trim().toLowerCase(),
            aluno.getCelular().replace(/\D/g, ""),
        ]);

        if (result.rows[0]?.id_aluno != null) {
            console.log(`Aluno cadastrado com sucesso. ID: ${result.rows[0].id_aluno}`);
            return true;
        }

        return false;

    } catch (error: unknown) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            (error as { code: string }).code === "23505"
        ) {
            console.warn(`[Aluno.cadastrarAluno] Cadastro duplicado:`, error);
        } else {
            console.error(`Erro ao cadastrar aluno: ${error}`);
        }

        return false;
    }
}

    /**
    * Remove um aluno do banco de dados
    * @param id_aluno ID do aluno a ser removido
    * @returns Boolean indicando se a remoção foi bem-sucedida
   */
    // Recebe o ID do aluno e realiza uma "remoção lógica" (não apaga do banco, apenas desativa)
static async removerAluno(id_aluno: number): Promise<boolean> {
    try {
        // ✅ Validação de entrada antes de qualquer operação
        if (!Number.isInteger(id_aluno) || id_aluno <= 0) {
            console.warn(`[Aluno.removerAluno] ID inválido: ${id_aluno}`);
            return false;
        }

        const aluno: AlunoDTO | null = await this.listarAluno(id_aluno);

        // ✅ Separado em dois ifs — fica claro POR QUE retornou false
        if (!aluno) {
            console.warn(`[Aluno.removerAluno] Aluno id=${id_aluno} não encontrado`);
            return false;
        }

        if (!aluno.status_aluno) {
            console.warn(`[Aluno.removerAluno] Aluno id=${id_aluno} já está inativo`);
            return false;
        }

        // ✅ Desativa os empréstimos do aluno
        const queryDeleteEmprestimoAluno = `
            UPDATE emprestimo
            SET status_emprestimo_registro = FALSE
            WHERE id_aluno = $1
        `;
        await database.query(queryDeleteEmprestimoAluno, [id_aluno]);

        // ✅ Desativa o aluno e usa rowCount para confirmar que algo foi alterado
        const queryDeleteAluno = `
            UPDATE aluno
            SET status_aluno = FALSE
            WHERE id_aluno = $1
        `;
        const { rowCount } = await database.query(queryDeleteAluno, [id_aluno]);

        // ✅ rowCount === 1 confirma que exatamente um registro foi afetado
        const removido = (rowCount ?? 0) > 0;

        if (!removido) {
            console.error(`[Aluno.removerAluno] UPDATE não afetou nenhuma linha para id=${id_aluno}`);
        }

        return removido;

    } catch (error: unknown) {
        console.error(`[Aluno.removerAluno] Erro ao remover id=${id_aluno}:`, error);
        return false;
    }
}

    /**
    * Atualiza os dados de um aluno no banco de dados.
    * @param aluno Objeto do tipo Aluno com os novos dados
    * @returns true caso sucesso, false caso erro
    */
    // Recebe um objeto Aluno com os dados atualizados e os salva no banco
    static async atualizarAluno(aluno: Aluno): Promise<boolean> {
    try {
        // ✅ Validação de entrada antes de qualquer operação
        if (!Number.isInteger(aluno.id_aluno) || aluno.id_aluno <= 0) {
            console.warn(`[Aluno.atualizarAluno] ID inválido: ${aluno.id_aluno}`);
            return false;
        }

        const alunoConsulta: AlunoDTO | null = await this.listarAluno(aluno.id_aluno);

        // ✅ Separado em dois ifs — fica claro POR QUE retornou false
        if (!alunoConsulta) {
            console.warn(`[Aluno.atualizarAluno] Aluno id=${aluno.id_aluno} não encontrado`);
            return false;
        }

        if (!alunoConsulta.status_aluno) {
            console.warn(`[Aluno.atualizarAluno] Aluno id=${aluno.id_aluno} está inativo`);
            return false;
        }

        // ✅ Sem aspas nos placeholders — bug corrigido
        const queryAtualizarAluno = `
            UPDATE aluno SET
                nome            = $1,
                sobrenome       = $2,
                data_nascimento = $3,
                endereco        = $4,
                celular         = $5,
                email           = $6
            WHERE id_aluno = $7
        `;

        const { rowCount } = await database.query(queryAtualizarAluno, [
            aluno.getNome().trim().toUpperCase(),
            aluno.getSobrenome().trim().toUpperCase(),
            aluno.getDataNascimento(),
            aluno.getEndereco()?.trim().toUpperCase() ?? null,
            aluno.getCelular().replace(/\D/g, ""),
            aluno.getEmail().trim().toLowerCase(),
            aluno.id_aluno,
        ]);

        // ✅ rowCount ?? 0 — defensivo contra null no tipo do pg
        const atualizado = (rowCount ?? 0) > 0;

        if (!atualizado) {
            console.error(`[Aluno.atualizarAluno] UPDATE não afetou nenhuma linha para id=${aluno.id_aluno}`);
        }

        return atualizado;

    } catch (error: unknown) {
        console.error(`[Aluno.atualizarAluno] Erro ao atualizar id=${aluno.id_aluno}:`, error);
        return false;
    }
}

}

// Exporta a classe Aluno para que possa ser importada e usada em outros arquivos do projeto
export default Aluno;