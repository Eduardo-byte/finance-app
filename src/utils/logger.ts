/**
 * A simple logging utility for the Personal Finance application.
 * Logs cleanly formatted messages to the Expo console.
 */

class AppLogger {
    private static isDev = __DEV__;

    static info(message: string, data?: any) {
        if (this.isDev) {
            console.log(`🔵 [INFO] ${message}`, data ? data : '');
        }
    }

    static warn(message: string, data?: any) {
        if (this.isDev) {
            console.warn(`🟠 [WARN] ${message}`, data ? data : '');
        }
    }

    static error(message: string, error?: any) {
        if (this.isDev) {
            console.error(`🔴 [ERROR] ${message}`, error ? error : '');
        }
    }

    static auth(message: string, data?: any) {
        if (this.isDev) {
            console.log(`🔐 [AUTH] ${message}`, data ? data : '');
        }
    }

    static network(message: string, data?: any) {
        if (this.isDev) {
            console.log(`🌐 [NETWORK] ${message}`, data ? data : '');
        }
    }
}

export default AppLogger;
