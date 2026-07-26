import { SEV_LABEL } from '../../config/constants';

export default function SeverityTag({ severity }) {
  return <span className={`tag sev-${severity}`}>{SEV_LABEL[severity]} severity</span>;
}
