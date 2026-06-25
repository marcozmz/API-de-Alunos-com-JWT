const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());

const JWT_SECRET = 'minha_chave_secreta_jwt_avaliacao3';

let usuarios = [];
let alunos = [];

function autenticar(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ message: 'Token não fornecido.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Token inválido ou expirado.' });
    }
    req.usuario = decoded;
    next();
  });
}

app.post('/register', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username e password são obrigatórios.' });
  }

  const existe = usuarios.find(u => u.username === username);
  if (existe) {
    return res.status(409).json({ message: 'Usuário já cadastrado.' });
  }

  const hash = await bcrypt.hash(password, 10);
  usuarios.push({ username, password: hash });

  return res.status(201).json({ message: 'Usuário criado com sucesso.' });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username e password são obrigatórios.' });
  }

  const usuario = usuarios.find(u => u.username === username);
  if (!usuario) {
    return res.status(401).json({ message: 'Usuário não encontrado.' });
  }

  const senhaCorreta = await bcrypt.compare(password, usuario.password);
  if (!senhaCorreta) {
    return res.status(401).json({ message: 'Senha incorreta.' });
  }

  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
  return res.status(200).json({ token });
});

app.get('/alunos', autenticar, (req, res) => {
  return res.status(200).json(alunos);
});


app.get('/alunos/medias', autenticar, (req, res) => {
  const medias = alunos.map(a => ({
    nome: a.nome,
    media: parseFloat(((a.nota1 + a.nota2) / 2).toFixed(2))
  }));
  return res.status(200).json(medias);
});


app.get('/alunos/aprovados', autenticar, (req, res) => {
  const resultado = alunos.map(a => {
    const media = (a.nota1 + a.nota2) / 2;
    return {
      nome: a.nome,
      status: media >= 6 ? 'aprovado' : 'reprovado'
    };
  });
  return res.status(200).json(resultado);
});

app.get('/alunos/:id', autenticar, (req, res) => {
  const id = parseInt(req.params.id);
  const aluno = alunos.find(a => a.id === id);

  if (!aluno) {
    return res.status(404).json({ message: 'Aluno não encontrado.' });
  }

  return res.status(200).json(aluno);
});

app.post('/alunos', autenticar, (req, res) => {
  const { id, nome, ra, nota1, nota2 } = req.body;

  if (id === undefined || !nome || !ra || nota1 === undefined || nota2 === undefined) {
    return res.status(400).json({ message: 'Campos obrigatórios: id, nome, ra, nota1, nota2.' });
  }

  const existe = alunos.find(a => a.id === id);
  if (existe) {
    return res.status(409).json({ message: 'Já existe um aluno com esse id.' });
  }

  const novoAluno = { id: parseInt(id), nome, ra, nota1: parseFloat(nota1), nota2: parseFloat(nota2) };
  alunos.push(novoAluno);

  return res.status(201).json(novoAluno);
});

app.put('/alunos/:id', autenticar, (req, res) => {
  const id = parseInt(req.params.id);
  const index = alunos.findIndex(a => a.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Aluno não encontrado.' });
  }

  const { nome, ra, nota1, nota2 } = req.body;

  if (nome !== undefined) alunos[index].nome = nome;
  if (ra !== undefined) alunos[index].ra = ra;
  if (nota1 !== undefined) alunos[index].nota1 = parseFloat(nota1);
  if (nota2 !== undefined) alunos[index].nota2 = parseFloat(nota2);

  return res.status(200).json(alunos[index]);
});

app.delete('/alunos/:id', autenticar, (req, res) => {
  const id = parseInt(req.params.id);
  const index = alunos.findIndex(a => a.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Aluno não encontrado.' });
  }

  alunos.splice(index, 1);
  return res.status(200).json({ message: 'Aluno removido com sucesso.' });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
