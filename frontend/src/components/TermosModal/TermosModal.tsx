'use client';

import { useEffect } from 'react';
import styles from './TermosModal.module.css';

interface TermosModalProps {
  onClose: () => void;
}

export function TermosModal({ onClose }: TermosModalProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="termos-modal-title"
    >
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />

      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 className={styles.title} id="termos-modal-title">
            Termos e Condições de Uso
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Fechar termos e condições"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className={styles.body}>
          <p className={styles.meta}>Última atualização: 19 de dezembro de 2026.</p>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>1. Aceitação dos Termos</h3>
            <p>
              Bem-vindo ao MyScreen-TV! Estes Termos e Condições de Uso estabelecem as regras
              para utilização da plataforma MyScreen-TV, incluindo seu site, aplicativo web,
              funcionalidades e serviços disponibilizados.
            </p>
            <p>
              Ao acessar, navegar ou utilizar o MyScreen-TV, o usuário declara que leu,
              compreendeu e concorda integralmente com as disposições estabelecidas neste documento.
              Caso não concorde com qualquer uma das condições aqui apresentadas, deverá
              interromper a utilização da plataforma.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>2. Sobre o MyScreen-TV</h3>
            <p>
              O MyScreen-TV é uma plataforma digital desenvolvida para proporcionar uma experiência
              de descoberta, organização e acompanhamento de conteúdos audiovisuais, incluindo
              filmes e séries.
            </p>
            <p>A plataforma poderá disponibilizar funcionalidades como:</p>
            <ul className={styles.list}>
              <li>Consulta de informações sobre filmes e séries.</li>
              <li>Exibição de sinopses, imagens, capas e informações técnicas.</li>
              <li>Organização de conteúdos em listas pessoais.</li>
              <li>Marcação de conteúdos como favoritos.</li>
              <li>Acompanhamento de filmes e séries assistidos.</li>
              <li>Recomendações e descoberta de novos conteúdos.</li>
              <li>Outras funcionalidades disponibilizadas futuramente.</li>
            </ul>
            <p>
              As funcionalidades poderão ser modificadas, atualizadas, ampliadas ou
              descontinuadas a qualquer momento, visando à melhoria contínua da experiência
              do usuário.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>3. Cadastro e Conta do Usuário</h3>
            <p>Determinadas funcionalidades poderão exigir a criação de uma conta.</p>
            <p>Ao realizar o cadastro, o usuário compromete-se a:</p>
            <ul className={styles.list}>
              <li>Fornecer informações verdadeiras, completas e atualizadas.</li>
              <li>Manter a confidencialidade de suas credenciais de acesso.</li>
              <li>Não compartilhar sua conta de maneira que comprometa sua segurança.</li>
              <li>Não utilizar informações de terceiros sem autorização.</li>
              <li>Comunicar eventuais acessos não autorizados à sua conta.</li>
            </ul>
            <p>
              O usuário será responsável pelas atividades realizadas por meio de sua conta,
              ressalvadas as hipóteses em que houver falhas de segurança ou responsabilidades
              atribuíveis à plataforma. O MyScreen-TV poderá suspender ou encerrar contas
              que violem estes Termos e Condições.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>4. Utilização da Plataforma</h3>
            <p>
              O usuário compromete-se a utilizar o MyScreen-TV de maneira lícita, ética
              e responsável.
            </p>
            <p>É expressamente proibido:</p>
            <ul className={styles.list}>
              <li>Utilizar a plataforma para atividades ilegais.</li>
              <li>Tentar acessar áreas restritas ou sistemas sem autorização.</li>
              <li>Realizar engenharia reversa, exploração de vulnerabilidades ou ataques à infraestrutura.</li>
              <li>Distribuir códigos maliciosos ou executar atividades que prejudiquem o funcionamento da plataforma.</li>
              <li>Utilizar mecanismos automatizados para extrair informações em larga escala sem autorização.</li>
              <li>Manipular, modificar ou explorar indevidamente os serviços disponibilizados.</li>
              <li>Violar direitos autorais, marcas registradas ou outros direitos de propriedade intelectual.</li>
            </ul>
            <p>
              A plataforma poderá adotar medidas técnicas e administrativas para prevenir abusos
              e proteger seus serviços.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>5. Conteúdos e Informações de Terceiros</h3>
            <p>
              O MyScreen-TV poderá utilizar serviços e fontes externas para apresentar
              informações relacionadas a filmes, séries e outros conteúdos audiovisuais.
              Entre essas fontes está o The Movie Database (TMDB), que fornece informações como
              títulos, sinopses, imagens, gêneros, elencos, datas de lançamento e avaliações.
            </p>
            <p>
              As informações disponibilizadas por serviços externos poderão sofrer alterações,
              apresentar inconsistências ou ficar temporariamente indisponíveis. O MyScreen-TV
              não garante a precisão, integridade ou disponibilidade permanente das informações
              fornecidas por terceiros.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>6. Propriedade Intelectual</h3>
            <p>
              A identidade visual, o nome MyScreen-TV, o logotipo, o código-fonte, o design
              da interface, a estrutura da plataforma e os demais elementos desenvolvidos
              especificamente para o serviço são protegidos pela legislação aplicável de
              propriedade intelectual.
            </p>
            <p>
              É proibida a reprodução, distribuição, modificação ou exploração comercial
              desses elementos sem autorização prévia do respectivo titular. Os direitos sobre
              imagens, pôsteres, marcas, títulos, personagens e demais materiais de terceiros
              pertencem aos seus respectivos proprietários.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>7. Serviços de Terceiros</h3>
            <p>
              O MyScreen-TV poderá integrar ou utilizar serviços externos para oferecer
              determinadas funcionalidades. Esses serviços poderão possuir seus próprios
              termos de utilização, políticas de privacidade e condições de funcionamento.
            </p>
            <p>O usuário reconhece que:</p>
            <ul className={styles.list}>
              <li>Serviços externos possuem políticas independentes.</li>
              <li>A disponibilidade desses serviços não depende exclusivamente do MyScreen-TV.</li>
              <li>Alterações realizadas por fornecedores externos poderão afetar funcionalidades da plataforma.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>8. Disponibilidade e Manutenção</h3>
            <p>
              O MyScreen-TV busca oferecer uma experiência estável e acessível, mas não garante
              disponibilidade ininterrupta ou funcionamento livre de erros. A plataforma poderá
              passar por manutenções programadas ou emergenciais, atualizações de segurança,
              melhorias de desempenho e alterações de infraestrutura.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>9. Limitação de Responsabilidade</h3>
            <p>
              Na medida permitida pela legislação aplicável, a plataforma não será responsável
              por interrupções causadas por falhas de conexão do usuário, indisponibilidade de
              serviços externos, informações incorretas fornecidas por fontes de terceiros,
              danos decorrentes do uso inadequado da plataforma ou problemas causados por
              dispositivos, softwares ou sistemas de terceiros.
            </p>
            <p>
              Esta disposição não exclui responsabilidades que não possam ser afastadas por
              força de lei, incluindo direitos assegurados aos consumidores pela legislação
              brasileira.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>10. Privacidade e Proteção de Dados</h3>
            <p>
              O tratamento de dados pessoais dos usuários será realizado conforme a Política
              de Privacidade do MyScreen-TV e a legislação aplicável, especialmente a Lei
              Geral de Proteção de Dados Pessoais (Lei n.&deg; 13.709/2018 — LGPD).
            </p>
            <p>Os dados poderão ser utilizados para:</p>
            <ul className={styles.list}>
              <li>Criar e administrar contas de usuários.</li>
              <li>Permitir a autenticação e o acesso à plataforma.</li>
              <li>Disponibilizar funcionalidades personalizadas.</li>
              <li>Manter a segurança e a integridade dos serviços.</li>
              <li>Identificar e prevenir atividades fraudulentas.</li>
              <li>Melhorar o desempenho e a experiência de utilização.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>11. Encerramento de Conta</h3>
            <p>
              O usuário poderá solicitar o encerramento de sua conta, observados os
              procedimentos disponibilizados pela plataforma. O MyScreen-TV também poderá
              suspender ou encerrar contas em situações de violação destes Termos, utilização
              fraudulenta ou ilegal dos serviços, tentativas de comprometimento da segurança
              da plataforma ou determinação judicial.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>12. Alterações dos Termos</h3>
            <p>
              Estes Termos e Condições poderão ser atualizados periodicamente para refletir
              mudanças na plataforma, na legislação ou nas práticas operacionais. A versão
              atualizada será disponibilizada na própria plataforma, acompanhada da respectiva
              data de atualização.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>13. Legislação Aplicável</h3>
            <p>
              Estes Termos e Condições são regidos pelas leis da República Federativa do
              Brasil. Eventuais controvérsias serão solucionadas conforme a legislação
              brasileira, respeitadas as regras de competência e os direitos assegurados ao
              consumidor.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>14. Disposições Gerais</h3>
            <p>
              Caso qualquer disposição destes Termos seja considerada inválida ou inexequível,
              as demais disposições permanecerão em vigor. A eventual tolerância quanto ao
              descumprimento de qualquer obrigação não representará renúncia de direitos ou
              alteração permanente destes Termos.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>15. Contato</h3>
            <p>
              Em caso de dúvidas, solicitações ou esclarecimentos relacionados a estes Termos
              e Condições, o usuário poderá entrar em contato por meio dos canais oficiais de
              atendimento do MyScreen-TV.
            </p>
          </section>
        </div>

        <div className={styles.footer}>
          <button type="button" className={styles.closeAction} onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
