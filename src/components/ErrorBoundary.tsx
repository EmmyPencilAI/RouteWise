import React, { ErrorInfo, ReactNode } from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('RouteWise ErrorBoundary caught an issue:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-white border-2 border-black p-6 shadow-[6px_6px_0px_#ea580c] text-center space-y-4">
            <div className="w-12 h-12 bg-orange-600 text-white flex items-center justify-center mx-auto border-2 border-black font-black text-xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
            
            <div className="space-y-1">
              <h2 className="font-display text-xl font-black uppercase tracking-tight text-black">
                RouteWise Operational Notice
              </h2>
              <p className="text-xs text-neutral-600 font-medium">
                The application encountered an unexpected runtime interruption.
              </p>
            </div>

            {this.state.error?.message && (
              <div className="p-3 bg-neutral-100 border border-black/20 text-left font-mono text-[11px] text-black/80 max-h-24 overflow-y-auto">
                {this.state.error.message}
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="w-full py-2.5 bg-black hover:bg-orange-600 text-white font-mono text-xs uppercase font-bold tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-[2px_2px_0px_#000]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
