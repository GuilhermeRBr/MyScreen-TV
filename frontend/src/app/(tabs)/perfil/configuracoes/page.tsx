import Link from 'next/link';
import { IconChevronLeft, IconUser } from '@/components/icons';
import styles from './page.module.css';

export default function ConfiguracoesPage() {
  return (
    <div className={styles.container}>
      <header className={styles.topBar}>
        <Link href="/perfil" className={styles.backButton} aria-label="Voltar para o perfil">
          <IconChevronLeft width={20} height={20} />
        </Link>
        <h1 className={styles.pageTitle}>Configurações</h1>
        <span className={styles.topBarSpacer} aria-hidden="true" />
      </header>

      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="Menu de configurações">
          <h2 className={styles.sidebarTitle}>Configurações</h2>
          <Link href="/perfil/editar" className={styles.sidebarItem} aria-current="page">
            <IconUser width={18} height={18} />
            <span>Editar perfil</span>
          </Link>
        </aside>

        <main className={styles.content}>
          <h2 className={styles.contentTitle}>Configurações da conta</h2>
          <p className={styles.description}>Gerencie seu perfil e suas informações pessoais.</p>
          <Link href="/perfil/editar" className={styles.editButton}>
            <IconUser width={18} height={18} />
            Editar perfil
          </Link>
        </main>
      </div>
    </div>
  );
}
