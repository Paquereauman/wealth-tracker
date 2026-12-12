import java.text.SimpleDateFormat
import java.util.Date

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val buildStamp = SimpleDateFormat("yyMMddHH").format(Date())

android {
    namespace = "fr.paquereau.richesse"
    compileSdk = 34
    defaultConfig {
        applicationId = "fr.paquereau.richesse"
        minSdk = 26
        targetSdk = 34
        versionCode = buildStamp.toInt()
        versionName = "1.0.$buildStamp"
        // gradle assembleDebug -Pdemo: separate demo copy (own data) installed side by side
        val demo = project.hasProperty("demo")
        if (demo) applicationIdSuffix = ".demo"
        manifestPlaceholders["appLabel"] = if (demo) "Wealth Demo" else "Wealth"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation("androidx.webkit:webkit:1.8.0")
}
