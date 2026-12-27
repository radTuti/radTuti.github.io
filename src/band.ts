export const bandColours = ['#C8452E', '#E08A6E', '#E3B23C', '#6FA055', '#3E9AA0', '#4F7FC0', '#8064B0'];

export const bandCss = `:root{${bandColours.map((colour, i) => `--band-${i + 1}:${colour}`).join(';')}}`;
