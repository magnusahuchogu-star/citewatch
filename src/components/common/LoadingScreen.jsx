import LoadingSpinner from './LoadingSpinner';

export default function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="loading-screen">
      <LoadingSpinner size="lg" label={message} />
    </div>
  );
}
