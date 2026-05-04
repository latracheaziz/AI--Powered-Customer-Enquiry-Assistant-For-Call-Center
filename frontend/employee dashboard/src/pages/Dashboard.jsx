import TriangleSTT from '../components/ui/TriangleSTT';
import SquareAnalytics from '../components/ui/SquareAnalytics';
import Button from '../components/ui/Button';
import './Dashboard.css';

export default function Dashboard() {
  return (
    <div className="dashboard-page">
      {/* Page Header */}
      <div className="page-header animate-fade-in">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Live STT transcription and analytics summary.</p>
        </div>
        <div className="page-header-actions">
          <Button variant="ghost" size="sm">Live View</Button>
          <Button variant="primary" size="sm">+ Export Data</Button>
        </div>
      </div>

      {/* Top Section: Triangle STT + 4 Squares */}
      <div className="dashboard-top-section animate-fade-in">
        <div className="stt-container-section">
          <TriangleSTT />
        </div>
        <div className="squares-container-section">
          <SquareAnalytics />
        </div>
      </div>
    </div>
  );
}
