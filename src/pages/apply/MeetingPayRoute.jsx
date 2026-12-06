import { useParams } from 'react-router-dom';
import MeetingPay from './MeetingPay';

/** /join/meeting/:token → the paid initial meeting page. */
export default function MeetingPayRoute() {
  const { token } = useParams();
  return <MeetingPay token={token} />;
}
