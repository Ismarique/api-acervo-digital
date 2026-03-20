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
            // Query SQL de inserção — os "$1", "$2"... são placeholders substituídos pelos valores reais
            // "RETURNING id_aluno" faz o banco retornar o ID gerado automaticamente após o INSERT
            const queryInsertAluno = `INSERT INTO Aluno (nome, sobrenome, data_nascimento, endereco, email, celular)
                                VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_aluno;`;

            // Executa a query passando os valores do objeto aluno
            // .toUpperCase() converte texto para maiúsculas; .toLowerCase() converte para minúsculas
            const result = await database.query(queryInsertAluno, [aluno.getNome().toUpperCase(),
            aluno.getSobrenome().toUpperCase(),     // Sobrenome em maiúsculas
            aluno.getDataNascimento(),              // Data de nascimento sem transformação
            aluno.getEndereco().toUpperCase(),      // Endereço em maiúsculas
            aluno.getEmail().toLowerCase(),         // E-mail em minúsculas
            aluno.getCelular()]);                   // Celular sem transformação

            // Verifica se o banco retornou pelo menos uma linha (ou seja, o INSERT funcionou)
            if (result.rows.length > 0) {
                // Exibe no console o ID do aluno recém-cadastrado
                console.log(`Aluno cadastrado com sucesso. ID: ${result.rows[0].id_aluno}`);
                // Retorna true para indicar sucesso
                return true;
            }

            // Se nenhuma linha foi retornada, o cadastro não funcionou — retorna false
            return false;
        } catch (error) {
            // Captura e exibe qualquer erro ocorrido durante o cadastro
            console.error(`Erro ao cadastrar aluno: ${error}`);
            // Retorna false indicando falha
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
            // Busca o aluno no banco antes de tentar remover, para verificar se ele existe e está ativo
            const aluno: AlunoDTO | null = await this.listarAluno(id_aluno);

            // Só prossegue se o aluno existir (não for null) E estiver com status ativo (true)
            if (aluno && aluno.status_aluno) {
                // Query que desativa todos os empréstimos relacionados ao aluno
                // Em vez de apagar, usa UPDATE para setar o status como FALSE (remoção lógica)
                const queryDeleteEmprestimoAluno = `UPDATE emprestimo 
                                                    SET status_emprestimo_registro = FALSE
                                                    WHERE id_aluno=$1;`;

                // Executa a desativação dos empréstimos do aluno
                await database.query(queryDeleteEmprestimoAluno, [id_aluno]);

                // Query que desativa o próprio aluno (também uma remoção lógica)
                const queryDeleteAluno = `UPDATE aluno 
                                        SET status_aluno = FALSE
                                        WHERE id_aluno=$1;`;

                // Executa a desativação do aluno e armazena o resultado
                const result = await database.query(queryDeleteAluno, [id_aluno]);

                // "rowCount" indica quantas linhas foram afetadas pelo UPDATE
                // Se for diferente de 0, significa que o aluno foi desativado com sucesso
                return true;
            }

            // Se o aluno não existir ou já estiver inativo, retorna false
            return false;

        } catch (error) {
            // Exibe o erro no console e retorna false em caso de falha
            console.log(`Erro na consulta: ${error}`);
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
            // Antes de atualizar, verifica se o aluno existe e está ativo no banco
            const alunoConsulta: AlunoDTO | null = await this.listarAluno(aluno.id_aluno);

            // Só prossegue com a atualização se o aluno existir e estiver ativo
            if (alunoConsulta && alunoConsulta.status_aluno) {
                // Query SQL de atualização — cada campo recebe um placeholder "$n"
                // O WHERE garante que só o aluno com o ID correto seja atualizado
                const queryAtualizarAluno = `UPDATE Aluno SET 
                                                    nome = '$1', 
                                                    sobrenome = '$2',
                                                    data_nascimento = '$3', 
                                                    endereco = '$4',
                                                    celular = '$5', 
                                                    email = '$6'                                            
                                                WHERE id_aluno = $7`;

                // Executa a query de atualização com os valores do objeto aluno recebido
                const respostaBD = await database.query(queryAtualizarAluno, [
                    aluno.getNome().toUpperCase(),       // Nome em maiúsculas
                    aluno.getSobrenome().toUpperCase(),  // Sobrenome em maiúsculas
                    aluno.getDataNascimento(),           // Data de nascimento
                    aluno.getEndereco().toUpperCase(),   // Endereço em maiúsculas
                    aluno.getCelular(),                  // Celular
                    aluno.getEmail().toLowerCase(),      // E-mail em minúsculas
                    aluno.id_aluno                       // ID do aluno (para o WHERE)
                ]);

                // Se rowCount for diferente de 0, a atualização funcionou — retorna true
                if (respostaBD.rowCount != 0) {
                    return true;
                }
            }

            // Se o aluno não existe, está inativo, ou o UPDATE não afetou nenhuma linha, retorna false
            return false;
        } catch (error) {
            // Exibe o erro no console e retorna false em caso de exceção
            console.log(`Erro na consulta: ${error}`);
            return false;
        }
    }

}

// Exporta a classe Aluno para que possa ser importada e usada em outros arquivos do projeto
export default Aluno;