#!/bin/sh
set -eu

temp_dir=$(mktemp -d)
trap 'rm -rf "$temp_dir"' EXIT

package_dir="$temp_dir/node_modules/@yext/phonenumber-util"
mkdir -p "$package_dir"
archive=$(npm pack --silent --ignore-scripts --pack-destination "$temp_dir")
tar -xzf "$temp_dir/$archive" -C "$package_dir" --strip-components=1

ln -s "$PWD/node_modules/libphonenumber-js" "$temp_dir/node_modules/libphonenumber-js"
cp src/__tests__/package-types.mts "$temp_dir/package-types.mts"
tsc --noEmit --strict --module NodeNext "$temp_dir/package-types.mts"
