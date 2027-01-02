import Link from 'next/link';
import { IconChevronLeft, IconSettings, IconUserPen } from '@/components/icons';
import { ProfileEditForm } from '@/components/ProfileEditForm/ProfileEditForm';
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
          <div>
            <div className={styles.brand}>
              <span className={styles.brandIcon}><IconSettings width={20} height={20} /></span>
              <div className={styles.brandCopy}>
                <h2>Configurações</h2>
                <p>Gerencie sua conta</p>
              </div>
            </div>
            <nav className={styles.navigation} aria-label="Configurações da conta">
              <Link href="/perfil/configuracoes" className={styles.sidebarItem} aria-current="page" aria-label="Editar perfil">
                <IconUserPen width={18} height={18} />
                <span>Editar perfil</span>
              </Link>
            </nav>
          </div>
        </aside>

        <main className={styles.content}>
          <header className={styles.contentHeader}>
            <h2 className={styles.contentTitle}>Editar perfil</h2>
          </header>
          <ProfileEditForm embedded />
        </main>
      </div>
    </div>
  );
}
