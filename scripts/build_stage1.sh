set -e
export JAVA_HOME=$(ls -d ~/jdk-17*); export PATH=$JAVA_HOME/bin:$PATH
SDK=~/sdk; BT=$SDK/build-tools/34.0.0; PLAT=$SDK/platforms/android-34/android.jar
cd ~/app; rm -rf out/gen out/cls out/dex out/res out/base.apk out/unsigned.apk out/aligned.apk
mkdir -p out/gen out/cls out/dex out/res
$BT/aapt2 compile --dir res -o out/res/app.zip
for d in /tmp/aars/flat/*/; do
  n=$(basename $d)
  [ -d "$d/res" ] && $BT/aapt2 compile --dir "$d/res" -o "out/res/$n.zip" || true
done
RS=""; for f in out/res/*.zip; do RS="$RS -R $f"; done
$BT/aapt2 link -o out/base.apk -I $PLAT --manifest out/AndroidManifest.merged.xml --java out/gen $RS --auto-add-overlay --output-text-symbols out/R.txt --min-sdk-version 21 --target-sdk-version 34 --version-code 13 --version-name 2.9 -A assets
python3 gen_r.py out/R.txt out/gen
python3 strip_r.py
CP="$PLAT"; for j in jars_clean/*.jar; do CP="$CP:$j"; done
javac -source 8 -target 8 -cp "$CP" -d out/cls $(find out/gen -name '*.java') src/com/maarek/thanaweya/*.java 2>&1 | grep -v 'warning:' || true
echo STAGE1_OK
