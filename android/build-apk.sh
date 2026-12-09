#!/bin/bash
# Builds the Qasid Android app (a Trusted Web Activity around https://qasid.thevellora.co.in) without Gradle:
# aapt2 -> javac -> d8 -> zipalign -> apksigner.
#
# Needs: JDK 17, Android build-tools 34 and platform android-34, Python 3, curl.
#   TOOLS     folder holding jdk/<jdk>/, bt/<build-tools>/ and plat/android-34/   (default D:/AIAssistant-build/tools)
#   WORK      scratch folder for libraries and build files                     (default D:/QasidAndroid-build)
#   KEYSTORE  release keystore, with its password in keystore-password.txt next to it
#   OUT       where the APK is written                                         (default android/dist)
# The signing key is not in this repo. Keep it safe: every update must be signed with the same key, and its
# SHA-256 fingerprint is published in /.well-known/assetlinks.json (see routes/index.js).
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
TOOLS="${TOOLS:-/d/AIAssistant-build/tools}"
WORK="${WORK:-/d/QasidAndroid-build}"
KEYSTORE="${KEYSTORE:-/c/Users/WINDOWS 10/Desktop/MU/qasid-android-signing/qasid.jks}"
OUT="${OUT:-$HERE/dist}"

VN=$(sed -n 's/^versionName=//p' "$HERE/version.properties" | tr -d '\r')
VC=$(sed -n 's/^versionCode=//p' "$HERE/version.properties" | tr -d '\r')
echo "Building Qasid $VN (build $VC)"

JAVA_HOME=$(ls -d "$TOOLS"/jdk/*/ | head -1); export JAVA_HOME; export PATH="$JAVA_HOME/bin:$PATH"
BT=$(ls -d "$TOOLS"/bt/*/ | head -1); JAR=$(ls "$TOOLS"/plat/android-34/android.jar)
exe() { [ -f "$1.exe" ] && echo "$1.exe" || echo "$1"; }
AAPT2=$(exe "$BT/aapt2"); ZIPALIGN=$(exe "$BT/zipalign")
cp_sep=":"; path() { echo "$1"; }
if command -v cygpath >/dev/null; then cp_sep=";"; path() { cygpath -m "$1"; }; fi

# androidx.browser 1.4.0 and what it needs at run time, from Google's Maven (and Maven Central for one jar)
LIBS="$WORK/libs"; mkdir -p "$LIBS"
fetch() { # url -> $LIBS/<name>/ (classes.jar, plus res/ for an .aar)
  local name; name=$(basename "$1"); name="${name%.*}"
  [ -f "$LIBS/$name/classes.jar" ] && return
  mkdir -p "$LIBS/$name"; curl -sfL "$1" -o "$LIBS/$name/pkg"
  case "$1" in
    *.aar) (cd "$LIBS/$name" && python -c "import zipfile;zipfile.ZipFile('pkg').extractall('.')") ;;
    *) mv "$LIBS/$name/pkg" "$LIBS/$name/classes.jar" ;;
  esac
  rm -f "$LIBS/$name/pkg"
}
G=https://dl.google.com/android/maven2
fetch $G/androidx/browser/browser/1.4.0/browser-1.4.0.aar
fetch $G/androidx/core/core/1.1.0/core-1.1.0.aar
fetch $G/androidx/annotation/annotation/1.1.0/annotation-1.1.0.jar
fetch $G/androidx/collection/collection/1.1.0/collection-1.1.0.jar
fetch $G/androidx/concurrent/concurrent-futures/1.0.0/concurrent-futures-1.0.0.jar
fetch $G/androidx/interpolator/interpolator/1.0.0/interpolator-1.0.0.aar
fetch $G/androidx/lifecycle/lifecycle-runtime/2.0.0/lifecycle-runtime-2.0.0.aar
fetch $G/androidx/lifecycle/lifecycle-common/2.0.0/lifecycle-common-2.0.0.jar
fetch $G/androidx/arch/core/core-common/2.0.0/core-common-2.0.0.jar
fetch $G/androidx/versionedparcelable/versionedparcelable/1.1.0/versionedparcelable-1.1.0.aar
fetch https://repo1.maven.org/maven2/com/google/guava/listenablefuture/1.0/listenablefuture-1.0.jar
LIBJARS=$(ls "$LIBS"/*/classes.jar)

W="$WORK/build"; rm -rf "$W"; mkdir -p "$W/gen" "$W/classes" "$W/dex"
# Resources: the app's own plus the libraries' (so their R classes exist), then the manifest and version
"$AAPT2" compile --dir "$(path "$HERE/res")" -o "$(path "$W/app.zip")"
"$AAPT2" compile --dir "$(path "$LIBS/core-1.1.0/res")" -o "$(path "$W/core.zip")"
"$AAPT2" compile --dir "$(path "$LIBS/browser-1.4.0/res")" -o "$(path "$W/browser.zip")"
"$AAPT2" link -o "$(path "$W/base.apk")" -I "$(path "$JAR")" --manifest "$(path "$HERE/AndroidManifest.xml")" \
  -R "$(path "$W/core.zip")" -R "$(path "$W/browser.zip")" --auto-add-overlay "$(path "$W/app.zip")" \
  --java "$(path "$W/gen")" --extra-packages androidx.core:androidx.browser \
  --min-sdk-version 21 --target-sdk-version 34 --version-code "$VC" --version-name "$VN"

CP="$(path "$JAR")"; for j in $LIBJARS; do CP="$CP$cp_sep$(path "$j")"; done
{ find "$W/gen" -name '*.java'; find "$HERE/src" -name '*.java'; } | while read -r f; do echo "\"$(path "$f")\""; done > "$W/sources.txt"
javac -encoding UTF-8 --release 8 -classpath "$CP" -nowarn -Xlint:-options -d "$(path "$W/classes")" "@$(path "$W/sources.txt")"
D8_IN=""; for j in $LIBJARS; do D8_IN="$D8_IN $(path "$j")"; done
(cd "$W/classes" && find . -name '*.class' > ../classlist.txt)
java -cp "$(path "$BT/lib/d8.jar")" com.android.tools.r8.D8 --lib "$(path "$JAR")" --min-api 21 --release \
  --output "$(path "$W/dex")" $(sed "s#^\./#$(path "$W/classes")/#" "$W/classlist.txt") $D8_IN 2>&1 | grep -v "^Warning" || true

cd "$W"
python - <<'PY'
import shutil, zipfile
shutil.copy("base.apk", "unsigned.apk")
with zipfile.ZipFile("unsigned.apk", "a") as z:
    z.write("dex/classes.dex", "classes.dex", compress_type=zipfile.ZIP_DEFLATED)
PY
"$ZIPALIGN" -p -f 4 unsigned.apk aligned.apk
mkdir -p "$OUT"; APK="$OUT/Qasid-$VN.apk"
PW=$(cat "$(dirname "$KEYSTORE")/keystore-password.txt")
java -jar "$(path "$BT/lib/apksigner.jar")" sign --ks "$(path "$KEYSTORE")" --ks-pass "pass:$PW" --key-pass "pass:$PW" \
  --out "$(path "$APK")" aligned.apk
java -jar "$(path "$BT/lib/apksigner.jar")" verify "$(path "$APK")" && echo "SIGNED_OK $APK"
