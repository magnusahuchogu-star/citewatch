import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, resetKey: props.resetKey };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  static getDerivedStateFromProps(props, state) {
    if (props.resetKey !== state.resetKey) {
      return { error: null, resetKey: props.resetKey };
    }
    return null;
  }

  componentDidCatch(error, info) {
    console.error(this.props.label || 'UI error:', error, info);
  }

  handleRetry = () => {
    this.setState({ error: null });
    this.props.onRetry?.();
  };

  render() {
    if (this.state.error) {
      const title = this.props.title || 'Something went wrong';
      const message =
        this.props.message ||
        'This part of the app hit an unexpected error. You can try again or refresh the page.';

      return (
        <div className="panel error-boundary">
          <h2>{title}</h2>
          <p className="panel-desc">{message}</p>
          <div className="error-boundary-actions">
            <button type="button" className="btn ghost" onClick={this.handleRetry}>
              Try again
            </button>
            <button type="button" className="btn" onClick={() => window.location.reload()}>
              Refresh page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
