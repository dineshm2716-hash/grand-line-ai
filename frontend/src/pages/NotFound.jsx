import { Link } from 'react-router-dom';
import { CompassRose } from '../components/PirateArt';

export default function NotFound() {
  return (
    <div className="notfound">
      <CompassRose size={140} />
      <h1>Lost at sea</h1>
      <p className="muted">That page is not on our charts.</p>
      <Link className="btn btn-primary" to="/dashboard">
        Back to the deck
      </Link>
    </div>
  );
}
