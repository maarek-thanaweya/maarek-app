# Signing password comes from the vault entry "maarek-release-keystore-passwords" (see BUILD.md).
# Export it before running: export MAAREK_KS_PASS=...  (never commit the real value)
: "${MAAREK_KS_PASS:?set MAAREK_KS_PASS from the vault first}"
set -e
export JAVA_HOME=$(ls -d ~/jdk-17*); export PATH=$JAVA_HOME/bin:$PATH
SDK=~/sdk; BT=$SDK/build-tools/34.0.0; PLAT=$SDK/platforms/android-34/android.jar
cd ~/app; rm -rf out && mkdir -p out/gen out/cls out/dex
$BT/aapt2 compile --dir res -o out/res.zip
$BT/aapt2 link -o out/base.apk -I $PLAT --manifest AndroidManifest.xml --java out/gen -R out/res.zip --auto-add-overlay --min-sdk-version 21 --target-sdk-version 34 --version-code 9 --version-name 2.5 -A assets
javac -source 8 -target 8 -bootclasspath $PLAT -d out/cls out/gen/com/maarek/thanaweya/R.java src/com/maarek/thanaweya/*.java 2>&1 | grep -v warning || true
$BT/d8 --lib $PLAT --min-api 21 --output out/dex $(find out/cls -name '*.class')
cd out && cp base.apk unsigned.apk && cd dex && zip -q -j ../unsigned.apk classes.dex && cd ..
$BT/zipalign -f -p 4 unsigned.apk aligned.apk
[ -f ~/maarek.jks ] || keytool -genkeypair -keystore ~/maarek.jks -alias maarek -keyalg RSA -keysize 2048 -validity 10000 -storepass "$MAAREK_KS_PASS" -keypass "$MAAREK_KS_PASS" -dname "CN=Maarek Thanaweya, O=Abanob, C=EG"
$BT/apksigner sign --ks ~/maarek.jks --ks-pass "pass:$MAAREK_KS_PASS" --key-pass "pass:$MAAREK_KS_PASS" --out maarek-thanaweya-2.5.apk aligned.apk
$BT/apksigner verify --verbose maarek-thanaweya-2.5.apk | head -5
$BT/aapt2 dump badging maarek-thanaweya-2.5.apk | head -6
ls -l maarek-thanaweya-2.5.apk
