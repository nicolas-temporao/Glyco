export type GlucoseUnit = "mmol/L" | "mg/dL";
export type ColorTheme = "light" | "dark" | "system";

export type Preferences = {
  unit: GlucoseUnit;
  theme: ColorTheme;
};
