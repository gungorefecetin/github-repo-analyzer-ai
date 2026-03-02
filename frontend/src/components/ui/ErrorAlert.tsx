interface ErrorAlertProps {
  message: string;
}

export function ErrorAlert({ message }: ErrorAlertProps) {
  return (
    <div className="rounded-lg border border-red-900/50 bg-red-950/30 p-4 text-red-400">
      <p className="text-sm font-medium">Error</p>
      <p className="mt-1 text-sm text-red-300">{message}</p>
    </div>
  );
}
