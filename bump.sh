#!/bin/sh
# Raises the version in index.html and version.json so open games show the update notice.
n=$(( $(sed -n 's/^const VERSION=\([0-9]*\);.*/\1/p' index.html) + 1 ))
sed -i "s/^const VERSION=[0-9]*;/const VERSION=$n;/; s/online\.js?v=[0-9]*/online.js?v=$n/" index.html
echo "{\"version\":$n}" > version.json
echo "version $n"
