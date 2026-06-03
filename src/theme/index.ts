import { useThemeStore } from '../store/useThemeStore';
import { lightColors, darkColors, ColorsType } from './colors';
import { spacing, SpacingType } from './spacing';
import { radius, RadiusType } from './radius';
import { typography, TypographyType } from './typography';
import { shadows, ShadowsType } from './shadows';

export interface ThemeType {
    colors: ColorsType;
    spacing: SpacingType;
    radius: RadiusType;
    typography: TypographyType;
    shadows: ShadowsType;
    isDarkMode: boolean;
}

export const useAppTheme = (): ThemeType => {
    const isDarkMode = useThemeStore((state) => state.isDarkMode);
    const colors = isDarkMode ? darkColors : lightColors;

    return {
        colors,
        spacing,
        radius,
        typography,
        shadows,
        isDarkMode,
    };
};

export * from './colors';
export * from './spacing';
export * from './radius';
export * from './typography';
export * from './shadows';
