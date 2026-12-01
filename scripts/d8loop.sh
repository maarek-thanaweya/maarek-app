export JAVA_HOME=$(ls -d ~/jdk-17*); export PATH=$JAVA_HOME/bin:$PATH
SDK=~/sdk; BT=$SDK/build-tools/34.0.0; PLAT=$SDK/platforms/android-34/android.jar
cd ~/app; mkdir -p out/dparts
# app classes first
if [ ! -f out/dparts/app_classes.dex ]; then
  $BT/d8 --lib $PLAT --min-api 21 --intermediate --output out/dparts $(find out/cls -name '*.class') 2>/dev/null
fi
for j in jars_clean/*.jar; do
  n=$(basename $j .jar)
  [ -f "out/dparts/$n/classes.dex" ] && continue
  mkdir -p "out/dparts/$n"
  $BT/d8 --lib $PLAT --min-api 21 --intermediate --output "out/dparts/$n" "$j" 2>/dev/null || { echo "FAIL $n"; exit 1; }
done
echo ALL_PARTS_DONE $(ls out/dparts | wc -l)
