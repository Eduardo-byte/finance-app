import { TextStyle } from 'react-native';

export const typography = {
    sizes: {
        display: 36,
        screenTitle: 28,
        sectionTitle: 20,
        cardTitle: 16,
        body: 15,
        caption: 13,
        label: 11,
    },
    weights: {
        regular: '400' as const,
        medium: '500' as const,
        semibold: '600' as const,
        bold: '700' as const,
    },
};

export type TypographyType = typeof typography;
