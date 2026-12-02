import { LEGAL } from '@/app/_landing/legal';

import { Brand } from './Brand';

/* House-standard disclaimer (funnel-commerce §3), in French. SuperMe supplied
   no disclaimer for this offer; have it checked before launch. */
const DISCLAIMER = [
  'Tous les contenus, ateliers et ressources sont proposés à des fins éducatives et d’accompagnement, pour le bien-être général uniquement.',
  'Ils ne remplacent pas un avis professionnel médical, psychologique ou juridique, et ne visent à diagnostiquer, traiter ou guérir aucune condition.',
  'Consultez un professionnel qualifié avant d’agir sur la base de ces informations.',
  'Les résultats varient d’une personne à l’autre ; aucun résultat précis n’est promis ni garanti.',
  'Les témoignages reflètent des expériences individuelles et ne garantissent pas des résultats similaires.',
  'Ce site n’est ni affilié à Meta ni approuvé par Meta. FACEBOOK et INSTAGRAM sont des marques déposées de Meta Platforms, Inc.',
];

export function SiteFooter({ padBottom = 0 }: { padBottom?: number }) {
  return (
    <footer className="footer" style={padBottom ? { paddingBottom: padBottom + 34 } : undefined}>
      <div className="container footer-inner">
        <Brand small />
        <div className="footnote">
          <p>
            {LEGAL.brand} est exploité par {LEGAL.entity} ({LEGAL.companyId}), {LEGAL.address}.
          </p>
          <p>
            <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> ·{' '}
            <a href={`mailto:${LEGAL.supportEmail}`}>{LEGAL.supportEmail}</a>
          </p>
          <p className="footer-disclaimer">{DISCLAIMER.join(' ')}</p>
          <p className="footer-links">
            <a href={LEGAL.privacyUrl} target="_blank" rel="noopener noreferrer">
              Politique de confidentialité
            </a>{' '}
            ·{' '}
            <a href={LEGAL.termsUrl} target="_blank" rel="noopener noreferrer">
              Conditions générales
            </a>{' '}
            ·{' '}
            <a href={LEGAL.refundUrl} target="_blank" rel="noopener noreferrer">
              Politique de remboursement
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
