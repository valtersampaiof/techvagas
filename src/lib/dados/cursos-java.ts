import type { CursoBase } from "./cursos";

/**
 * Cursos de Java para quem está começando, com certificado (de curso ou de prova).
 * Vale o aviso do catálogo principal: gratuidade, preço, carga horária e certificado mudam; confira no site antes de publicar.
 * A primeira habilidade de cada curso é a principal dele. Cargas horárias marcadas "estimada" não vêm da página do curso.
 */
export const CURSOS_JAVA: CursoBase[] = [
  { titulo: "Java para iniciantes", instituicao: "Cursa", link: "https://cursa.app/pt/curso-gratuito/java-para-iniciantes-bdhd",
    gratuito: true, preco: "Gratuito, com certificado digital gratuito (é preciso usar o app da Cursa)", cargaHoraria: 12, nivel: "iniciante", certificado: true,
    descricao: "Em português, do zero: JVM, instalação do JDK, tipos, condicionais, laços, arrays e métodos, com exercícios. Cerca de 12 h de vídeo.",
    habilidades: [["java", "iniciante"], ["logica", "iniciante"]] },
  { titulo: "Aprenda Java (interativo)", instituicao: "Coddy", link: "https://coddy.tech/certification/pt/java",
    gratuito: true, preco: "Gratuito, com certificado gratuito", cargaHoraria: 15, nivel: "iniciante", certificado: true,
    descricao: "Curso em português em que você escreve código em cada aula, direto no navegador, e recebe certificado ao concluir. Carga estimada.",
    habilidades: [["java", "iniciante"], ["logica", "iniciante"]] },
  { titulo: "Primeiros Passos com Java", instituicao: "DIO", link: "https://www.dio.me/",
    gratuito: true, preco: "Gratuito (a plataforma exige cadastro)", cargaHoraria: 10, nivel: "iniciante", certificado: true,
    descricao: "Curso introdutório em português da DIO, com certificado de conclusão. Procure pelo título dentro da plataforma. Carga estimada.",
    habilidades: [["java", "iniciante"], ["logica", "iniciante"]] },
  { titulo: "Java Programming: Solving Problems with Software", instituicao: "Duke University (Coursera)", link: "https://www.coursera.org/learn/java-programming",
    gratuito: false, preco: "Certificado pago ou incluído na assinatura Coursera Plus; há ajuda financeira", cargaHoraria: 20, nivel: "iniciante", certificado: true,
    descricao: "Primeiro curso da especialização de Java da Duke: escrever, rodar e depurar programas, condicionais, laços, métodos, testes e classes. Em inglês, com legendas.",
    habilidades: [["java", "iniciante"], ["logica", "iniciante"], ["testes", "iniciante"]] },
  { titulo: "Object Oriented Programming in Java (especialização)", instituicao: "UC San Diego e Duke (Coursera)", link: "https://www.coursera.org/specializations/object-oriented-programming",
    gratuito: false, preco: "Assinatura Coursera (certificado pago; há ajuda financeira)", cargaHoraria: 80, nivel: "intermediario", certificado: true,
    descricao: "Orientação a objetos, estruturas de dados e um projeto final, com certificado profissional. Em inglês; ajuda ter visto o básico de programação antes.",
    habilidades: [["java", "intermediario"], ["logica", "intermediario"]] },
  { titulo: "Oracle Certified Foundations Associate, Java (prova 1Z0-811)", instituicao: "Oracle", link: "https://education.oracle.com/",
    gratuito: false, preco: "Prova paga; confira o valor atual no site da Oracle", cargaHoraria: 60, nivel: "iniciante", certificado: true,
    descricao: "A certificação oficial de entrada em Java, feita para estudantes e iniciantes. É uma prova, não um curso: estude com os cursos desta página antes. Carga de preparação estimada.",
    habilidades: [["java", "iniciante"], ["logica", "iniciante"]] },
];
