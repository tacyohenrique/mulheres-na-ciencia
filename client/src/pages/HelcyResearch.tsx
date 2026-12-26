import { Link } from "wouter";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { helcySources } from "@/data/helcy";
export default function HelcyResearch() {
  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <main className="helcy-research">
        <header className="helcy-hero">
          <div>
            <p className="challenge-eyebrow">
              Ciência da comunidade · Pernambuco
            </p>
            <h1>Helcy Galindo</h1>
            <p className="helcy-lead">
              A biodiversidade do nosso litoral tem histórias que ainda estamos
              aprendendo a reconhecer.
            </p>
            <p>
              Professora, bióloga e mestre em Biologia Animal pela UFPE. Sua
              pesquisa conecta o trabalho de campo, a observação ao microscópio
              e a descrição de espécies.
            </p>
            <div className="helcy-actions">
              <Link href="/desafios?jogo=taxonomia" className="cosmos-btn">
                Investigar como uma taxonomista →
              </Link>
              <a href="#descoberta" className="challenge-link">
                Conhecer a descoberta ↓
              </a>
            </div>
          </div>
          <figure>
            <img
              src="/helcy/retrato.jpg"
              alt="Helcy Galindo em um laboratório, junto a um microscópio"
              width="766"
              height="766"
              fetchPriority="high"
            />
            <figcaption>
              Professora e pesquisadora da nossa comunidade. Foto enviada para a
              mostra.
            </figcaption>
          </figure>
        </header>
        <section id="descoberta" className="helcy-discovery">
          <div>
            <p className="challenge-eyebrow">Ponta de Pedras · Goiana · PE</p>
            <h2>Uma nova espécie descrita em equipe.</h2>
            <p className="helcy-species">
              <i>Clathria (Thalysias) repens</i>
            </p>
            <p>
              Helcy Galindo, John N. A. Hooper e Ulisses Pinheiro descreveram
              essa esponja marinha em um artigo publicado na <i>Zootaxa</i> em
              30 de outubro de 2014.
            </p>
            <p>
              Ela foi encontrada sobre rochas, em águas rasas de Ponta de
              Pedras. O nome <i>repens</i> remete ao crescimento que se estende
              sobre o substrato, como quem rasteja.
            </p>
            <p>
              A contribuição não termina em dar um nome: o trabalho descreve
              características que permitem reconhecer e comparar a espécie. O
              artigo também redescreve <i>Clathria (Thalysias) basiarenacea</i>.
            </p>
            <a
              href={helcySources[0].url}
              target="_blank"
              rel="noopener noreferrer"
              className="challenge-link"
            >
              Ler o artigo original →
            </a>
          </div>
          <figure className="helcy-figure">
            <img
              src="/helcy/figura5-000.jpg"
              alt="Figura 5 do artigo: a mesma esponja Clathria repens no ambiente natural, recém-coletada e preservada em etanol"
              width="2008"
              height="2300"
              loading="lazy"
            />
            <figcaption>
              <strong>Uma esponja, três condições.</strong> A: no ambiente
              natural. B: recém-coletada. C: em etanol. A cor muda com a
              preservação; isso não basta para separar espécies. Barra de
              escala: 6 cm. Figura 5 de Galindo, Hooper & Pinheiro (2014),
              Zootaxa, p. 588. © Magnolia Press.
            </figcaption>
          </figure>
        </section>
        <section data-voice-section="metodo" className="helcy-method">
          <p className="challenge-eyebrow">Da coleta à descrição</p>
          <h2>Como se reconhece uma espécie?</h2>
          <p>
            Uma foto chama a atenção. A identificação exige reunir e comparar
            evidências.
          </p>
          <ol className="helcy-process">
            <li>
              <strong>Registrar a coleta</strong>
              <p>
                Local, data e ambiente acompanham a amostra. Os exemplares do
                artigo foram coletados em maio e junho de 2012, em Ponta de
                Pedras.
              </p>
            </li>
            <li>
              <strong>Observar a forma</strong>
              <p>
                A equipe descreveu crescimento, superfície e organização do
                corpo. A cor é uma pista, mas pode mudar após a preservação.
              </p>
            </li>
            <li>
              <strong>Examinar as estruturas</strong>
              <p>
                Microscopia óptica e eletrônica revelaram o esqueleto e as
                espículas, pequenas estruturas de sustentação. Forma, tamanho e
                ornamentação entram na comparação.
              </p>
            </li>
            <li>
              <strong>Comparar e publicar</strong>
              <p>
                Os resultados foram comparados com descrições de outras
                espécies. Os exemplares de referência receberam os códigos
                UFPEPOR 1379 e 1331 na coleção da UFPE.
              </p>
            </li>
          </ol>
        </section>
        <section data-voice-section="segredo" className="helcy-microscopy">
          <figure className="helcy-figure">
            <img
              src="/helcy/figura7-000.png"
              alt="Figura 7: micrografias das espículas de Clathria repens, com estruturas lisas, espinhos e diferentes formas"
              width="2008"
              height="2088"
              loading="lazy"
            />
            <figcaption>
              Espículas de <i>C. repens</i>. Nos detalhes E e H aparecem cabeças
              com microespinhos; J mostra um acantóstilo. As barras têm escalas
              diferentes: consulte a legenda original antes de comparar
              tamanhos. Figura 7 de Galindo, Hooper & Pinheiro (2014), Zootaxa,
              p. 590. © Magnolia Press.
            </figcaption>
          </figure>
          <div>
            <p className="challenge-eyebrow">O detalhe que o olho não vê</p>
            <h2>Pequenas estruturas. Grandes pistas.</h2>
            <p>
              As espículas não são desenhos: estas são imagens obtidas por
              microscopia e publicadas no artigo. A equipe reconheceu três
              categorias de estilos estruturais, incluindo dois estilos
              auxiliares com cabeças microespinhosas.
            </p>
            <p>
              Na taxonomia, diferenças precisam ser interpretadas em conjunto.
              Uma característica isolada não substitui a comparação com outras
              espécies.
            </p>
            <Link href="/desafios?jogo=taxonomia" className="cosmos-btn">
              Montar meu dossiê de evidências →
            </Link>
          </div>
        </section>
        <section data-voice-section="formacao" className="helcy-background">
          <div>
            <p className="challenge-eyebrow">Pesquisa e docência</p>
            <h2>Do laboratório para a sala de aula.</h2>
            <p>
              Helcy relata formação em Bacharelado em Ciências Biológicas /
              Ciências Ambientais e Licenciatura Plena em Ciências Biológicas
              pela UFPE, além de duas especializações voltadas à docência e à
              gestão escolar.
            </p>
            <p>
              Seu mestrado em Biologia Animal investigou as esponjas do litoral
              norte de Pernambuco. A dissertação de 2013 registra{" "}
              <strong>198 exemplares, 11 localidades e 31 espécies</strong>, no
              levantamento de 2007–2011.
            </p>
            <p>
              Esses números pertencem à dissertação. O artigo de 2014 apresenta
              outro recorte: a descrição de <i>C. repens</i> e a redescrição de{" "}
              <i>C. basiarenacea</i>.
            </p>
            <details>
              <summary>Formação e fontes</summary>
              <ul>
                <li>
                  Bacharelado em Ciências Biológicas / Ciências Ambientais —
                  UFPE.
                </li>
                <li>Licenciatura Plena em Ciências Biológicas — UFPE.</li>
                <li>
                  Especialização em Ensino e Docência em Curso Técnico e
                  Superior.
                </li>
                <li>
                  Especialização em Gestão Escolar e Docência no Ensino Médio e
                  EJA.
                </li>
                <li>
                  Mestrado em Biologia Animal — UFPE; dissertação de 2013.
                </li>
              </ul>
              <p>
                Graduação e especializações: relato de Helcy enviado para a
                mostra. Mestrado e levantamento: repositório institucional da
                UFPE.
              </p>
            </details>
          </div>
          <figure>
            <img
              src="/helcy/sala-de-aula.jpg"
              alt="Helcy ensinando Biologia junto a desenhos de células no quadro"
              width="910"
              height="910"
              loading="lazy"
            />
            <figcaption>
              Biologia na sala de aula. Foto enviada para a mostra.
            </figcaption>
          </figure>
        </section>
        <section className="challenge-sheet">
          <h2>Ciência que começa perto de nós</h2>
          <p>
            Identificar espécies ajuda a tornar a biodiversidade conhecida. Este
            trabalho mostra como observações do litoral pernambucano podem
            contribuir para a ciência e para o ensino.
          </p>
          <div className="helcy-actions">
            <Link
              className="challenge-link"
              href="/desafios?cientista=helcy-galindo"
            >
              Jogar as três etapas da investigação de Helcy →
            </Link>
            <a
              className="challenge-link"
              href="https://www.instagram.com/bioprofessora_helcy/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Conhecer seu trabalho como professora ↗
            </a>
          </div>
        </section>
        <section
          data-voice-section="fontes"
          className="helcy-sources"
          aria-label="Fontes consultadas"
        >
          <h2>Continuar a pesquisa</h2>
          <p>
            Galindo, H.; Hooper, J. N. A.; Pinheiro, U. (2014).{" "}
            <i>
              Clathria (Thalysias) from Brazil: New species and redescription of
              Clathria (Thalysias) basiarenacea.
            </i>{" "}
            Zootaxa 3878(6), 580–592.
          </p>
          <ul>
            {helcySources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
          <p>
            Fotos pessoais e formação complementar: material enviado por Helcy
            para a mostra. Imagens científicas: figuras do artigo, com autoria e
            referência preservadas.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
