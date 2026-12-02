// وحدة عملة الروبي وبالتة الـ 16,777,216 لون وتدرجات الاسم والخطوط المزخرفة
const RubyPaletteModule = {
    arabicFonts: ["Cairo", "Amiri", "Tajawal", "Changa", "Reem Kufi", "Aref Ruqaa"],
    async applyCustomNameStyle(hexColor, glow, fontFamily, gradientCss = "") {
        const isFree = canUserDo(currentUser.rank, "all") || getRankObj(currentUser.rank).freeRubyColor;
        const cost = isFree ? 0 : APP_CONFIG.RUBY_COLOR_COST;
        if ((currentUser.rubies || 0) < cost) throw new Error("رصيد الروبي غير كافٍ!");
        await db.ref(`profiles/${currentUser.uid}`).update({
            rubies: (currentUser.rubies || 0) - cost,
            customColor: hexColor,
            customGlow: glow,
            customFont: fontFamily,
            customGradient: gradientCss
        });
    }
};
