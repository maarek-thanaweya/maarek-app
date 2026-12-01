set -e
export JAVA_HOME=$(ls -d ~/jdk-17*); export PATH=$JAVA_HOME/bin:$PATH
SDK=~/sdk; BT=$SDK/build-tools/34.0.0
cd ~/app/out && cp base.apk unsigned.apk && cd dex && zip -q -j ../unsigned.apk *.dex && cd ..
$BT/zipalign -f -p 4 unsigned.apk aligned.apk
$BT/apksigner sign --ks ~/maarek.jks --ks-pass env:MAAREK_KS_PASS --key-pass env:MAAREK_KS_PASS --out maarek-thanaweya-2.9.apk aligned.apk
$BT/apksigner verify --print-certs maarek-thanaweya-2.9.apk | head -3
$BT/aapt2 dump badging maarek-thanaweya-2.9.apk | head -3
ls -l maarek-thanaweya-2.9.apk
echo STAGE3_OK
