type LogLevel = 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  // [key: string] significa que pode ter qualquer campo extra
  // ex: logger.info('Foto processada', { produtoId: '123', tamanho: 2048 })
  [key: string]: unknown;
}

function log(level: LogLevel, message: string, extra?: Record<string, unknown>): void {
  const entry: LogEntry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...extra,
  };

  // Usamos console.log pra tudo — o nível fica dentro do JSON
  // o CloudWatch captura tudo que vai pro stdout
  console.log(JSON.stringify(entry));
}

export const logger = {
  info: (message: string, extra?: Record<string, unknown>) =>
    log('info', message, extra),

  warn: (message: string, extra?: Record<string, unknown>) =>
    log('warn', message, extra),

  error: (message: string, extra?: Record<string, unknown>) =>
    log('error', message, extra),
};
